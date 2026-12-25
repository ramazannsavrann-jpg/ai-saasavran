/* telefon Türkçeyse ve adreste dil yoksa Türkçe açılır */
if(!location.hash&&/^tr/i.test(navigator.language||''))location.replace('#tr');
