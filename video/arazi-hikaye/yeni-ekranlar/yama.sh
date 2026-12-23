l=$1; read a b <<< $(python3 -c "import json;T=json.load(open('$l/z.json'))['T'];print(int((T[6]-.45)*30),int((T[7]+.35)*30))")
python3 cek2.py $l $a $b $l/yama.mp4
ffmpeg -v error -y -i $l/son.mp4 -i $l/yama.mp4 -filter_complex "[0:v]trim=end_frame=$a,setpts=PTS-STARTPTS[x];[1:v]setpts=PTS-STARTPTS[y];[0:v]trim=start_frame=$b,setpts=PTS-STARTPTS[z];[x][y][z]concat=n=3:v=1:a=0[v]" -map "[v]" -map 0:a -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30 -c:a copy -movflags +faststart $l/son2.mp4
echo "$l $a $b $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 $l/son.mp4 | head -1) $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 $l/son2.mp4 | head -1)"
