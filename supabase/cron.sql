-- Hava bültenini her gün 05:15 ve 17:15'te (Türkiye saati) çalıştırır.
-- ÖNCE: Database → Extensions bölümünden pg_cron ve pg_net'i etkinleştirin.
-- Aşağıdaki iki değeri kendi bilgilerinizle değiştirip SQL Editor'de çalıştırın.
select vault.create_secret('https://PROJE-KIMLIGINIZ.supabase.co', 'project_url');
select vault.create_secret('BURAYA-CRON_SECRET-DEGERINIZ', 'cron_secret');

select cron.unschedule(jobname) from cron.job where jobname in ('bulten-sabah','bulten-aksam');
select cron.schedule('bulten-sabah', '15 2 * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='project_url') || '/functions/v1/bulletin',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='cron_secret')),
    body := '{}'::jsonb, timeout_milliseconds := 60000);
$$);
select cron.schedule('bulten-aksam', '15 14 * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='project_url') || '/functions/v1/bulletin',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='cron_secret')),
    body := '{}'::jsonb, timeout_milliseconds := 60000);
$$);
