-- Daha önce schema.sql çalıştırılmış projeler için: önce schema.sql'i yeniden çalıştırın, sonra bunu.
update public.settings set value='7' where key='trial_days';
-- Eskiden otomatik verilen "deneme" abonelikleri kapatılır (artık deneme, kayıt tarihinden hesaplanıyor)
update public.subscriptions set status='cancelled', note=coalesce(note,'')||' (deneme sistemi değişti)' where source='deneme' and status='active';
