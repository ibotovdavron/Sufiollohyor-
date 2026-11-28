-- YULDUZ BERISHNI TO‘XTATISH (barcha yo‘llar: o‘yinlar, sirli xatolar, ustozlar, musobaqa, turnir, savol va test g‘oliblari)
-- Bazaga 2026-11-28 da qo‘llangan. Faqat yulduz QO‘SHISH bloklanadi; ayirish (jarima) ishlaydi.
-- Ilgari olingan yulduzlar o‘chmaydi.

create or replace function public.block_star_gain() returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' then
    if coalesce(NEW.stars, 0) > 0 then
      if TG_TABLE_NAME = 'sm_players' then NEW.stars := 0; return NEW; end if;
      return null; -- yulduz qo'shadigan yangi yozuv bekor qilinadi
    end if;
    return NEW; -- 0 yoki manfiy (jarima) — ruxsat
  end if;
  if coalesce(NEW.stars, 0) > coalesce(OLD.stars, 0) then NEW.stars := OLD.stars; end if; -- oshirish mumkin emas
  return NEW;
end; $$;

do $$ declare t text; begin
  foreach t in array array['game_stars','sirli_stars','teacher_stars','question_winners','daily_question_winners','test_winners','sm_players'] loop
    execute format('drop trigger if exists block_star_gain on public.%I', t);
    execute format('create trigger block_star_gain before insert or update on public.%I for each row execute function public.block_star_gain()', t);
  end loop;
end $$;

-- QAYTA YOQISH UCHUN (kerak bo‘lsa):
-- do $$ declare t text; begin foreach t in array array['game_stars','sirli_stars','teacher_stars','question_winners','daily_question_winners','test_winners','sm_players'] loop execute format('drop trigger if exists block_star_gain on public.%I', t); end loop; end $$;
