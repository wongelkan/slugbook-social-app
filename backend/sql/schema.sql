-- drop in reverse dependency order
DROP TABLE IF EXISTS saved_post;
DROP TABLE IF EXISTS post;
DROP TABLE IF EXISTS membership;
DROP TABLE IF EXISTS "group";
DROP TABLE IF EXISTS "user";

-- user: email, name, password (hash), id is uuid
CREATE TABLE "user" (
  id   UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  data JSONB NOT NULL
);

-- group: owner refs user who created it, data has name
CREATE TABLE "group" (
  id    UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  owner UUID REFERENCES "user"(id) NOT NULL,
  data  JSONB NOT NULL
);

-- membership: join table links users to groups
CREATE TABLE membership (
  "user"  UUID REFERENCES "user"(id) NOT NULL,
  "group" UUID REFERENCES "group"(id) NOT NULL,
  PRIMARY KEY ("user", "group")
);

-- post: owner, optional group. data has content, date, access
CREATE TABLE post (
  id      UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  owner   UUID REFERENCES "user"(id) NOT NULL,
  "group" UUID REFERENCES "group"(id),
  post    UUID REFERENCES post(id),
  data    JSONB NOT NULL
);

-- saved_post: join table linking users to posts they have saved
CREATE TABLE saved_post (
  "user" UUID REFERENCES "user"(id) NOT NULL,
  "post" UUID REFERENCES post(id) NOT NULL,
  PRIMARY KEY ("user", "post")
);
