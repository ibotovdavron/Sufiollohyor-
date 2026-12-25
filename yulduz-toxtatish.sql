-- YULDUZ BERISHNI TO‘XTATISH (barcha yo‘llar: o‘yinlar, sirli xatolar, ustozlar, musobaqa, turnir, savol va test g‘oliblari)
-- Bazaga 2026-11-28 da qo‘llangan. Faqat yulduz QO‘SHISH bloklanadi; ayirish (jarima) ishlaydi.
-- Ilgari olingan yulduzlar o‘chmaydi.

create or replace function public.block_star_gain() returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' then
    if coalesce(NEW.stars, 0) > 0 then
      if TG_TABLE_NAME = 'sm_players' then NEW.stars := 0; return NEW; end if;
      -- Istisno (2026-12-25): tugagan, lekin sovrini hali berilmagan shaxmat turnirining haqiqiy 1-2-3-o‘rinlari
      if TG_TABLE_NAME = 'teacher_stars' then
        if to_jsonb(NEW)->>'teacher' = 'Turnir' and exists (
          select 1 from public.tn_events e
          join public.tn_matches f on f.event_id = e.id and f.round = e.rounds and f.winner is not null
          left join public.tn_matches t on t.event_id = e.id and t.round = 99
          where e.status = 'done' and not e.awarded
            and (to_jsonb(NEW)->>'student_name', NEW.stars) in (
              (f.winner, e.prizes[1]),
              (case when f.winner = f.p1 then f.p2 else f.p1 end, e.prizes[2]),
              (t.winner, e.prizes[3]))
        ) then return NEW; end if;
      end if;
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
