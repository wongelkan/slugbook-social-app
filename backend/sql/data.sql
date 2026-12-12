-- seed three users; passwords hashed with bcrypt (no pgcrypto required)
INSERT INTO "user" (id, data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    jsonb_build_object(
      'email', 'molly@books.com',
      'name', 'Molly Member',
      'password', '$2b$10$a3gAfWE1tFG3dP//7LsWkO93OSr45BZnfZO1jhw5rDkn1Vu/NpkVa'));

INSERT INTO "user" (id, data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    jsonb_build_object(
      'email', 'anna@books.com',
      'name', 'Anna Admin',
      'password', '$2b$10$Iy7qSH6F7tcamg7nlGwfCebO1pOpIV.JTS8XLfA4tEM7DDsTUoIfK'));

INSERT INTO "user" (id, data) VALUES
  ('00000000-0000-0000-0000-000000000003',
    jsonb_build_object(
      'email', 'charlie@books.com',
      'name', 'Charlie Reader',
      'password', '$2b$10$IgU/IhEw5SdVocxLmi0jae0G0msP7dJ1kGoznaaTg6HfIlnT2IGZu'));

-- groups used for membership and post visibility; owned by Anna Admin
INSERT INTO "group" (id, owner, data) VALUES
  ('00000000-0000-0000-0000-000000000011',
   '00000000-0000-0000-0000-000000000002', '{"name": "Sci-Fi Books"}');

INSERT INTO "group" (id, owner, data) VALUES
  ('00000000-0000-0000-0000-000000000012',
   '00000000-0000-0000-0000-000000000002', '{"name": "Mystery Books"}');

INSERT INTO "group" (id, owner, data) VALUES
  ('00000000-0000-0000-0000-000000000013',
   '00000000-0000-0000-0000-000000000002', '{"name": "Fantasy Books"}');

INSERT INTO "group" (id, owner, data) VALUES
  ('00000000-0000-0000-0000-000000000014',
   '00000000-0000-0000-0000-000000000002', '{"name": "Romance Books"}');

INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000012');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000013');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000011');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000013');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000014');
INSERT INTO membership ("user", "group") VALUES
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000014');

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000011',
    jsonb_build_object('content', 'Just finished Dune. Incredible!',
      'date', NOW()));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000011',
    jsonb_build_object('content', 'Neuromancer is cyberpunk at its finest.',
      'date', NOW() - INTERVAL '1 day'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000011',
    jsonb_build_object('content', 'Foundation changed how I think.',
      'date', NOW() - INTERVAL '2 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000011',
    jsonb_build_object('content', 'Enders Game is a perfect starter.',
      'date', NOW() - INTERVAL '3 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000012',
    jsonb_build_object('content', 'Gone Girl kept me guessing till the end.',
      'date', NOW() - INTERVAL '1 day'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000012',
    jsonb_build_object('content', 'Sherlock Holmes is timeless.',
      'date', NOW() - INTERVAL '4 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000012',
    jsonb_build_object('content', 'And Then There Were None is the best.',
      'date', NOW() - INTERVAL '6 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000012',
    jsonb_build_object('content', 'The Girl with the Dragon Tattoo gripped me.',
      'date', NOW() - INTERVAL '9 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000013',
    jsonb_build_object('content', 'Name of the Wind is lyrical prose.',
      'date', NOW() - INTERVAL '2 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000013',
    jsonb_build_object('content', 'Lord of the Rings is the gold standard.',
      'date', NOW() - INTERVAL '5 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000013',
    jsonb_build_object('content', 'Way of Kings starts slow but pays off.',
      'date', NOW() - INTERVAL '7 days'));

INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000013',
    jsonb_build_object('content', 'A Wizard of Earthsea is minimalist fantasy.',
      'date', NOW() - INTERVAL '10 days'));

-- top level posts (no group)
-- molly public
INSERT INTO post (id, owner, data) VALUES
  ('00000000-0000-0000-0001-000000000001',
    '00000000-0000-0000-0000-000000000001',
    jsonb_build_object('content', 'My public reading journal.',
      'date', NOW() - INTERVAL '11 days'));

-- molly private
INSERT INTO post (id, owner, data) VALUES
  ('00000000-0000-0000-0001-000000000002',
    '00000000-0000-0000-0000-000000000001',
    jsonb_build_object('content', 'My private reading notes.',
      'access', 'private',
      'date', NOW() - INTERVAL '12 days'));

-- anna public
INSERT INTO post (id, owner, data) VALUES
  ('00000000-0000-0000-0001-000000000003',
    '00000000-0000-0000-0000-000000000002',
    jsonb_build_object('content', 'Books I read this month.',
      'access', 'public',
      'date', NOW() - INTERVAL '13 days'));

-- anna private
INSERT INTO post (id, owner, data) VALUES
  ('00000000-0000-0000-0001-000000000004',
    '00000000-0000-0000-0000-000000000002',
    jsonb_build_object('content', 'My private book wishlist.',
      'access', 'private',
      'date', NOW() - INTERVAL '14 days'));

-- charlie in Romance Books group
INSERT INTO post (id, owner, "group", data) VALUES
  ('00000000-0000-0000-0001-000000000005',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000014',
    jsonb_build_object('content', 'Pride and Prejudice is a masterpiece.',
      'date', NOW() - INTERVAL '15 days'));

-- anna in Romance Books group
INSERT INTO post (id, owner, "group", data) VALUES
  ('00000000-0000-0000-0001-000000000006',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000014',
    jsonb_build_object('content', 'Outlander is my favourite romance series.',
      'date', NOW() - INTERVAL '16 days'));

-- two more posts in Romance Books (group 14) so group has ≥4 posts (Anna is in 14)
INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000014',
    jsonb_build_object('content', 'Jane Eyre is a classic for good reason.',
      'date', NOW() - INTERVAL '17 days'));
INSERT INTO post (owner, "group", data) VALUES
  ('00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000014',
    jsonb_build_object('content', 'Wuthering Heights is intense and memorable.',
      'date', NOW() - INTERVAL '18 days'));
