-- IMPORTANT: Run this entire script in your Supabase SQL Editor.
-- It will create a test user, 2 accounts, trades, and screenshots.
-- After running, you can log in using:
-- Email: mock@peakyledger.com
-- Password: password123

DO $$
DECLARE
    new_user_id UUID := '00000000-0000-0000-0000-000000000000';
    acc1_id UUID := '11111111-1111-1111-1111-111111111111';
    acc2_id UUID := '22222222-2222-2222-2222-222222222222';
    trade1_id UUID := 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1';
    trade2_id UUID := 'b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2';
    trade3_id UUID := 'c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3';
BEGIN

    -- 1. Insert auth user (this fires the trigger to create public.profiles)
    -- Using gen_salt('bf') and crypt for password 'password123'
    INSERT INTO auth.users (
        id, instance_id, email, encrypted_password, email_confirmed_at, 
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) VALUES (
        new_user_id, '00000000-0000-0000-0000-000000000000', 'mock@peakyledger.com',
        crypt('password123', gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}', '{"full_name":"Mock Trader"}',
        now(), now(), 'authenticated', 'authenticated'
    ) ON CONFLICT (id) DO NOTHING;

    -- Update profile timezone if needed
    UPDATE public.profiles SET default_currency = 'USD' WHERE id = new_user_id;

    -- 2. Insert Accounts
    INSERT INTO public.accounts (id, user_id, name, broker, account_id, starting_balance, currency, is_active)
    VALUES 
        (acc1_id, new_user_id, 'Prop Challenge 1', 'manual', '#123456', 50000, 'USD', true),
        (acc2_id, new_user_id, 'Master Account', 'manual', '#987654', 100000, 'USD', true)
    ON CONFLICT (id) DO NOTHING;

    -- 3. Insert Trades
    INSERT INTO public.trades (id, user_id, account_id, symbol, display_symbol, asset_class, side, entry_price, exit_price, quantity, entry_time, exit_time, status, gross_pnl, fees, net_pnl, currency, contract_multiplier, setup, satisfaction, plan_adherence, emotion, r_multiple, duration_minutes, source)
    VALUES
        -- Trade 1: XAUUSD Breakout
        (trade1_id, new_user_id, acc1_id, 'XAUUSD', 'XAU/USD', 'forex', 'LONG', 2000, 2010, 2, now() - interval '1 day', now() - interval '1 day' + interval '1 hour', 'CLOSED', 2000, 10, 1990, 'USD', 100, 'Breakout', 5, 5, 'calm', 2.0, 60, 'manual'),
        -- Trade 2: NAS100 Reversal
        (trade2_id, new_user_id, acc1_id, 'NAS100', 'NAS100', 'forex', 'SHORT', 15000, 15050, 1, now() - interval '2 days', now() - interval '2 days' + interval '30 minutes', 'CLOSED', -500, 5, -505, 'USD', 10, 'Reversal', 2, 3, 'fomo', -1.0, 30, 'manual'),
        -- Trade 3: EURUSD Pullback
        (trade3_id, new_user_id, acc2_id, 'EURUSD', 'EUR/USD', 'forex', 'LONG', 1.0850, 1.0890, 5, now() - interval '3 days', now() - interval '3 days' + interval '2 hours', 'CLOSED', 2000, 15, 1985, 'USD', 100000, 'Pullback', 4, 5, 'calm', 2.5, 120, 'manual')
    ON CONFLICT (id) DO NOTHING;

    -- 4. Insert Screenshots (Pointing to local Next.js public/mock-images paths)
    -- Because the table asks for a Supabase Storage path, we'll store the local web path,
    -- and assuming your Next.js frontend has a way to render either absolute paths or local public files,
    -- this will serve the purpose for UI mock rendering.
    INSERT INTO public.screenshots (id, user_id, trade_id, storage_path, file_size, original_size, caption)
    VALUES
        (gen_random_uuid(), new_user_id, trade1_id, '/mock-images/xauusd.png', 100000, 100000, 'XAUUSD Breakout Chart'),
        (gen_random_uuid(), new_user_id, trade2_id, '/mock-images/nas100.png', 100000, 100000, 'NAS100 Sharp Reversal'),
        (gen_random_uuid(), new_user_id, trade3_id, '/mock-images/eurusd.png', 100000, 100000, 'EURUSD Pullback Entry')
    ON CONFLICT DO NOTHING;

END $$;
