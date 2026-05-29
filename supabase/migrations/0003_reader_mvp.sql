-- Phase 3: AI Reader MVP full loop
-- Adds EPUB support metadata, batch translation progress, glossary priority/locking,
-- chapter recaps, reading progress, project characters, and platform glossary terms.

ALTER TABLE public.reader_projects
  DROP CONSTRAINT IF EXISTS reader_projects_status_check;

ALTER TABLE public.reader_projects
  ADD CONSTRAINT reader_projects_status_check
  CHECK (status IN ('uploaded', 'parsing', 'parsed', 'translating', 'ready', 'failed'));

ALTER TABLE public.reader_projects
  ADD COLUMN IF NOT EXISTS file_type TEXT NOT NULL DEFAULT 'txt',
  ADD COLUMN IF NOT EXISTS total_chars INTEGER NOT NULL DEFAULT 0 CHECK (total_chars >= 0),
  ADD COLUMN IF NOT EXISTS translated_chars INTEGER NOT NULL DEFAULT 0 CHECK (translated_chars >= 0),
  ADD COLUMN IF NOT EXISTS last_read_chapter_id UUID REFERENCES public.reader_chapters(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS last_read_position NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (last_read_position >= 0 AND last_read_position <= 100),
  ADD COLUMN IF NOT EXISTS last_read_at TIMESTAMPTZ;

ALTER TABLE public.reader_projects
  DROP CONSTRAINT IF EXISTS reader_projects_file_type_check;

ALTER TABLE public.reader_projects
  ADD CONSTRAINT reader_projects_file_type_check CHECK (file_type IN ('txt', 'epub'));

UPDATE public.reader_projects
SET
  total_chars = CASE WHEN total_chars = 0 THEN char_count ELSE total_chars END,
  file_type = CASE WHEN original_filename ILIKE '%.epub' THEN 'epub' ELSE file_type END,
  status = CASE WHEN status = 'parsed' THEN 'ready' ELSE status END;

ALTER TABLE public.reader_chapters
  ADD COLUMN IF NOT EXISTS chapter_recap TEXT,
  ADD COLUMN IF NOT EXISTS reading_progress NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (reading_progress >= 0 AND reading_progress <= 100),
  ADD COLUMN IF NOT EXISTS last_read_at TIMESTAMPTZ;

ALTER TABLE public.project_glossary_terms
  ADD COLUMN IF NOT EXISTS is_locked BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS source_priority INTEGER NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS updated_by_user BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.ai_jobs
  DROP CONSTRAINT IF EXISTS ai_jobs_job_type_check;

ALTER TABLE public.ai_jobs
  ADD CONSTRAINT ai_jobs_job_type_check
  CHECK (job_type IN ('translate_chapter', 'extract_glossary', 'chapter_recap', 'extract_characters'));

CREATE TABLE IF NOT EXISTS public.project_characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.reader_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  role TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  first_seen_chapter_id UUID REFERENCES public.reader_chapters(id) ON DELETE SET NULL,
  confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.70 CHECK (confidence >= 0 AND confidence <= 1),
  source TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, name_zh)
);

CREATE TABLE IF NOT EXISTS public.book_glossary_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term_zh TEXT NOT NULL UNIQUE,
  term_en TEXT NOT NULL,
  explanation TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  priority INTEGER NOT NULL DEFAULT 80,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reader_projects_user_file_type_idx ON public.reader_projects (user_id, file_type);
CREATE INDEX IF NOT EXISTS reader_projects_user_last_read_idx ON public.reader_projects (user_id, last_read_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS reader_chapters_project_progress_idx ON public.reader_chapters (project_id, reading_progress);
CREATE INDEX IF NOT EXISTS project_glossary_terms_lock_idx ON public.project_glossary_terms (project_id, is_locked DESC, source_priority ASC);
CREATE INDEX IF NOT EXISTS project_characters_project_idx ON public.project_characters (project_id);
CREATE INDEX IF NOT EXISTS project_characters_user_idx ON public.project_characters (user_id);
CREATE INDEX IF NOT EXISTS book_glossary_terms_category_idx ON public.book_glossary_terms (category, priority ASC);
CREATE INDEX IF NOT EXISTS book_glossary_terms_term_idx ON public.book_glossary_terms (term_zh);

ALTER TABLE public.project_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_glossary_terms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own project characters" ON public.project_characters;
CREATE POLICY "Users can read own project characters" ON public.project_characters
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own project characters" ON public.project_characters;
CREATE POLICY "Users can insert own project characters" ON public.project_characters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own project characters" ON public.project_characters;
CREATE POLICY "Users can update own project characters" ON public.project_characters
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own project characters" ON public.project_characters;
CREATE POLICY "Users can delete own project characters" ON public.project_characters
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can read platform glossary terms" ON public.book_glossary_terms;
CREATE POLICY "Anyone can read platform glossary terms" ON public.book_glossary_terms
  FOR SELECT USING (true);

DROP TRIGGER IF EXISTS project_characters_updated_at ON public.project_characters;
CREATE TRIGGER project_characters_updated_at
  BEFORE UPDATE ON public.project_characters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS book_glossary_terms_updated_at ON public.book_glossary_terms;
CREATE TRIGGER book_glossary_terms_updated_at
  BEFORE UPDATE ON public.book_glossary_terms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('reader_uploads', 'reader_uploads', false, 20971520, ARRAY['text/plain', 'application/epub+zip'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = ARRAY['text/plain', 'application/epub+zip'];

INSERT INTO public.book_glossary_terms (term_zh, term_en, explanation, category, priority) VALUES
  ('修真', 'cultivation', 'The practice of refining body, qi, and spirit toward transcendence.', 'cultivation', 10),
  ('炼气', 'Qi Refining', 'The introductory cultivation realm focused on sensing and refining qi.', 'realm', 11),
  ('筑基', 'Foundation Establishment', 'A realm where cultivators consolidate their spiritual foundation.', 'realm', 12),
  ('金丹', 'Golden Core', 'A major realm marked by forming a golden core of condensed power.', 'realm', 13),
  ('元婴', 'Nascent Soul', 'A realm where a spiritual infant-like soul takes form.', 'realm', 14),
  ('化神', 'Soul Transformation', 'An advanced realm centered on transforming and strengthening the soul.', 'realm', 15),
  ('返虚', 'Void Refinement', 'A high realm involving refinement through emptiness and the void.', 'realm', 16),
  ('合体', 'Body Integration', 'A realm where body, soul, and cultivation are deeply unified.', 'realm', 17),
  ('大乘', 'Great Ascension', 'A peak mortal realm before tribulation or ascension.', 'realm', 18),
  ('渡劫', 'Tribulation Transcendence', 'A realm or process of surviving heavenly tribulations.', 'realm', 19),
  ('飞升', 'ascension', 'The act of rising to a higher realm or immortal plane.', 'cultivation', 20),
  ('灵根', 'spiritual root', 'Innate aptitude that determines cultivation potential and affinity.', 'cultivation', 21),
  ('灵气', 'spiritual qi', 'Ambient spiritual energy used in cultivation and techniques.', 'cultivation', 22),
  ('真气', 'true qi', 'Refined internal energy controlled by cultivators or martial artists.', 'cultivation', 23),
  ('丹田', 'dantian', 'The internal energy center where qi is gathered and refined.', 'body', 24),
  ('经脉', 'meridians', 'Internal channels through which qi circulates.', 'body', 25),
  ('识海', 'sea of consciousness', 'The inner mental-spiritual space that holds awareness and divine sense.', 'body', 26),
  ('神识', 'divine sense', 'A spiritual perception that extends beyond normal senses.', 'body', 27),
  ('元神', 'primordial spirit', 'The core spiritual self or soul essence of a cultivator.', 'body', 28),
  ('道心', 'Dao heart', 'A cultivator’s resolve, principles, and alignment with their path.', 'cultivation', 29),
  ('心魔', 'heart demon', 'Inner demons or obsessions that obstruct cultivation.', 'cultivation', 30),
  ('天劫', 'heavenly tribulation', 'A cosmic trial, often lightning, that tests cultivators.', 'cultivation', 31),
  ('雷劫', 'lightning tribulation', 'A tribulation formed from heavenly lightning.', 'cultivation', 32),
  ('法宝', 'dharma treasure', 'A magical treasure or artifact refined for combat or utility.', 'artifact', 33),
  ('灵宝', 'spirit treasure', 'A higher-grade treasure imbued with spiritual power.', 'artifact', 34),
  ('仙器', 'immortal artifact', 'A rare artifact associated with immortals or upper realms.', 'artifact', 35),
  ('飞剑', 'flying sword', 'A sword controlled through qi or divine sense, often used for flight or combat.', 'artifact', 36),
  ('符箓', 'talisman', 'Inscribed paper, jade, or other medium that stores a spell effect.', 'artifact', 37),
  ('阵法', 'formation', 'A structured spell array used for defense, attack, concealment, or gathering energy.', 'technique', 38),
  ('禁制', 'restriction', 'A magical seal or ward that limits access or movement.', 'technique', 39),
  ('丹药', 'pill', 'An alchemical medicine used for healing, cultivation, or breakthroughs.', 'alchemy', 40),
  ('灵石', 'spirit stone', 'A crystal containing spiritual qi, commonly used as currency or fuel.', 'item', 41),
  ('乾坤袋', 'cosmos pouch', 'A storage pouch with expanded internal space.', 'item', 42),
  ('储物戒', 'storage ring', 'A ring with spatial storage capacity.', 'item', 43),
  ('洞府', 'cave abode', 'A cultivator’s secluded dwelling or cultivation residence.', 'world', 44),
  ('宗门', 'sect', 'A cultivation organization or school.', 'sect', 45),
  ('掌门', 'sect master', 'The leader of a sect.', 'sect', 46),
  ('长老', 'elder', 'A senior authority within a sect or clan.', 'sect', 47),
  ('内门', 'inner sect', 'The more privileged and advanced division of a sect.', 'sect', 48),
  ('外门', 'outer sect', 'The entry-level division of a sect.', 'sect', 49),
  ('核心弟子', 'core disciple', 'A highly valued disciple with strong status and resources.', 'sect', 50),
  ('亲传弟子', 'direct disciple', 'A disciple personally taught by a master.', 'sect', 51),
  ('散修', 'rogue cultivator', 'An unaffiliated cultivator without sect backing.', 'identity', 52),
  ('魔修', 'demonic cultivator', 'A cultivator who practices demonic or forbidden methods.', 'identity', 53),
  ('妖兽', 'demon beast', 'A monstrous beast with spiritual power or intelligence.', 'creature', 54),
  ('灵兽', 'spirit beast', 'A beast with spiritual nature, often tamed or allied.', 'creature', 55),
  ('神通', 'divine ability', 'A powerful innate or cultivated supernatural ability.', 'technique', 56),
  ('功法', 'cultivation method', 'A structured method for cultivation practice.', 'technique', 57),
  ('剑诀', 'sword art', 'A sword technique or manual.', 'technique', 58),
  ('身法', 'movement technique', 'A technique focused on speed, footwork, or evasive movement.', 'technique', 59),
  ('炼丹', 'alchemy', 'The art of refining pills and medicinal substances.', 'alchemy', 60),
  ('炼器', 'artifact refining', 'The craft of forging and refining magical tools.', 'artifact', 61),
  ('机缘', 'fortuitous encounter', 'A lucky opportunity or fated chance that advances cultivation.', 'plot', 62),
  ('秘境', 'secret realm', 'A hidden dimension or sealed area rich with danger and treasure.', 'world', 63),
  ('传承', 'inheritance', 'A legacy of techniques, treasures, or knowledge left by a predecessor.', 'plot', 64),
  ('道侣', 'Dao companion', 'A romantic or cultivation partner on the path of the Dao.', 'identity', 65)
ON CONFLICT (term_zh) DO UPDATE SET
  term_en = EXCLUDED.term_en,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category,
  priority = EXCLUDED.priority,
  updated_at = now();
