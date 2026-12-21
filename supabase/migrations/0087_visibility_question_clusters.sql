-- brand_visibility: güven aralığı için soru bazlı toplamlar (cl) da döner (21 Aralık ölçüm denetimi).
-- Aynı sorunun tekrarları ve farklı motorlardaki cevapları bağımsız değildir; birim sorudur (engine/src/metrics.ts questionInterval).
-- cl.e = bu motorun, cl.r = ölçümdeki bütün motorların toplamı. n: cevap, g: farklı soru, nn: Σn², men/rec/cite: [Σk², Σk·n].
-- Dönüş tipi değiştiği için drop + create; eski sütunların adı ve anlamı aynı (eski uygulama sürümleri çalışmaya devam eder).
drop function if exists brand_visibility(uuid, measurement_type);
create function brand_visibility(p_brand uuid, p_type measurement_type) returns table (
  run_id uuid, run_at timestamptz, provider text, model text,
  brand_id uuid, brand_name text, is_target boolean, n int, mentioned int, recommended int, cited int, prompts int, cl jsonb
) language sql stable security invoker set search_path = public as $$
  with cell as (
    select r.id as run_id, coalesce(r.finished_at, r.created_at) as run_at, resp.provider, resp.model, m.brand_id, resp.prompt_id,
           count(*) as n,
           count(*) filter (where m.mentioned) as men,
           count(*) filter (where m.recommended) as rec,
           count(*) filter (where m.cited) as cite
    from runs r
    join responses resp on resp.run_id = r.id and resp.measurement_type = p_type
    join mentions m on m.response_id = resp.id
    where r.brand_id = p_brand and r.status = 'done' and r.measurement_type = p_type
    group by r.id, r.finished_at, r.created_at, resp.provider, resp.model, m.brand_id, resp.prompt_id
  ), per_engine as (
    select c.run_id, c.run_at, c.provider, c.model, c.brand_id,
           sum(c.n) as n, sum(c.men) as men, sum(c.rec) as rec, sum(c.cite) as cite, count(distinct c.prompt_id) as g,
           jsonb_build_object('n', sum(c.n), 'g', count(*), 'nn', sum(c.n * c.n),
             'men', jsonb_build_array(sum(c.men * c.men), sum(c.men * c.n)),
             'rec', jsonb_build_array(sum(c.rec * c.rec), sum(c.rec * c.n)),
             'cite', jsonb_build_array(sum(c.cite * c.cite), sum(c.cite * c.n))) as cl
    from cell c group by c.run_id, c.run_at, c.provider, c.model, c.brand_id
  ), question as (
    select c.run_id, c.brand_id, c.prompt_id, sum(c.n) as n, sum(c.men) as men, sum(c.rec) as rec, sum(c.cite) as cite
    from cell c group by c.run_id, c.brand_id, c.prompt_id
  ), per_run as (
    select q.run_id, q.brand_id,
           jsonb_build_object('n', sum(q.n), 'g', count(*), 'nn', sum(q.n * q.n),
             'men', jsonb_build_array(sum(q.men * q.men), sum(q.men * q.n)),
             'rec', jsonb_build_array(sum(q.rec * q.rec), sum(q.rec * q.n)),
             'cite', jsonb_build_array(sum(q.cite * q.cite), sum(q.cite * q.n))) as cl
    from question q group by q.run_id, q.brand_id
  )
  select e.run_id, e.run_at, e.provider, e.model, b.id, b.name, b.id = p_brand,
         e.n::int, e.men::int, e.rec::int, e.cite::int, e.g::int,
         jsonb_build_object('e', e.cl, 'r', a.cl)
  from per_engine e
  join per_run a on a.run_id = e.run_id and a.brand_id = e.brand_id
  join brands b on b.id = e.brand_id
  order by 2, 6;
$$;
