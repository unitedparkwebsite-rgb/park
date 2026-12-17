begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C1 SEED
-- File: admin_phase_c1_seed.sql
-- Status: PREPARED FOR MANUAL EXECUTION AFTER admin_phase_c1.sql
-- Description:
--   Seeds exact initial values from src/data/company.ts and src/data/socialMedia.ts.
--   Safe and idempotent (ON CONFLICT DO NOTHING).
-- ==============================================================================

insert into public.site_contact_settings (
  id,
  unified_phone,
  phone,
  fax,
  email,
  website,
  address_ar,
  address_en,
  riyadh_address_ar,
  riyadh_address_en,
  workshops_ar,
  workshops_en
) values (
  'default',
  '920022190',
  '+966 12 6604411',
  '+966 12 6695276',
  'info@park.com.sa',
  'https://www.park.com.sa',
  'مركز الحموري، شارع البلدية، حي العزيزية، ص.ب 22427، جدة، المملكة العربية السعودية',
  'Al Hamouri Center, Al-Baladiyah Street, Al-Aziziyah District, P.O. Box 22427, Jeddah, Saudi Arabia',
  'شارع عمر المختار، حي الأمل، ص.ب 12643، الرياض، المملكة العربية السعودية',
  'Omar Al-Mukhtar Street, Al-Amal District, P.O. Box 12643, Riyadh, Saudi Arabia',
  'ورش الصيانة المركزية: منطقة مكة المكرمة ومنطقة الرياض',
  'Central Maintenance Workshops: Makkah Region & Riyadh Region'
)
on conflict (id) do nothing;

insert into public.site_social_links (
  id,
  platform,
  label_ar,
  label_en,
  handle,
  url,
  is_active,
  sort_order
) values
  (
    '11111111-1111-4111-8111-000000000001',
    'instagram',
    'إنستغرام',
    'Instagram',
    '@united_park_co',
    'https://www.instagram.com/united_park_co',
    true,
    0
  ),
  (
    '11111111-1111-4111-8111-000000000002',
    'facebook',
    'فيسبوك',
    'Facebook',
    'unitedparkco',
    'https://www.facebook.com/unitedparkco',
    true,
    1
  ),
  (
    '11111111-1111-4111-8111-000000000003',
    'x',
    'إكس (X)',
    'X',
    '@united_park_co',
    'https://x.com/united_park_co',
    true,
    2
  ),
  (
    '11111111-1111-4111-8111-000000000004',
    'snapchat',
    'سناب شات',
    'Snapchat',
    '@united_park',
    'https://www.snapchat.com/@united_park',
    true,
    3
  ),
  (
    '11111111-1111-4111-8111-000000000005',
    'threads',
    'ثريدز',
    'Threads',
    '@united_park_co',
    'https://www.threads.com/@united_park_co',
    true,
    4
  ),
  (
    '11111111-1111-4111-8111-000000000006',
    'tiktok',
    'تيك توك',
    'TikTok',
    '@united_park_co',
    'https://www.tiktok.com/@united_park_co',
    true,
    5
  ),
  (
    '11111111-1111-4111-8111-000000000007',
    'youtube',
    'يوتيوب',
    'YouTube',
    'United Park Group',
    'https://www.youtube.com/channel/UCMv2NCRnVS409kD6cqMqv1w',
    true,
    6
  )
on conflict (id) do nothing;

commit;
