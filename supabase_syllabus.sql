-- Create tables for Course Database (non-destructive in prod)
CREATE TABLE IF NOT EXISTS techniques (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT,
    description TEXT,
    key_points TEXT,
    common_errors TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    order_index SERIAL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS syllabus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grade_id UUID REFERENCES grades(id) ON DELETE CASCADE,
    technique_id UUID REFERENCES techniques(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Grades (idempotent)
INSERT INTO grades (id, name, description, order_index)
VALUES ('f4e412b0-7e13-41fa-9d5b-7ee33016c264', '6e Kyu & 5e Kyu (Débutant)', 'Déplacements, Chutes, Ikkyo, Shiho Nage (statique).', 0)
ON CONFLICT (id) DO NOTHING;

-- Insert Techniques (idempotent)
INSERT INTO techniques (id, name, category, description, key_points, common_errors) VALUES
('81272337-55ba-4385-91a6-cbb418dda0e5', 'Immobiliser sans blesser.', 'TECHNIQUES DE CONTRÔLE (KATAME WAZA)', NULL, NULL, NULL),
('d02cbd84-5c7a-475e-8cb0-03cba90b8c69', 'IKKYO (Premier Principe)', 'TECHNIQUES DE CONTRÔLE (KATAME WAZA)', 'Contrôle du bras de Uke en agissant sur le coude et le poignet pour l''amener au sol à plat ventre.', 'Contrôler le coude de Uke avec votre centre (Hara), pas avec la force des bras. Votre bras doit être "lourd" et non "poussant".', 'Pousser vers l''extérieur ou tirer vers soi. Il faut couper vers le bas et l''avant.'),
('05a4e8b9-c60e-405e-ba0e-47bb71deffd9', 'NIKYO (Deuxième Principe)', 'TECHNIQUES DE CONTRÔLE (KATAME WAZA)', 'Clé de poignet en flexion prononcée (douleur articulaire).', 'Amener le poignet de Uke vers son épaule, puis couper verticalement vers son centre. Le coude de Uke doit être bloqué contre votre poitrine.', 'Tordre le poignet loin du corps de Uke (perte de levier).'),
('0ce81d68-2265-4846-bddd-5fcb8b3a3a21', 'SANKYO (Troisième Principe)', 'TECHNIQUES DE CONTRÔLE (KATAME WAZA)', 'Torsion en spirale ascendante du bras (monte-bouchon).', 'Utiliser la tranche de la main (tegatana) pour vriller tout le bras de Uke jusqu''à son épaule, le forçant à se mettre sur la pointe des pieds.', NULL),
('6874cd44-6673-4c7a-a6a2-82de17361a51', 'YONKYO (Quatrième Principe)', 'TECHNIQUES DE CONTRÔLE (KATAME WAZA)', 'Pression sur le nerf radial (intérieur de l''avant-bras).', 'Ce n''est pas un pincement, c''est une projection de l''énergie (Ki) à travers la base de l''index, comme une coupe de sabre dans l''os.', NULL),
('663980db-5ae7-4223-8b28-3c0e5ca4d2cc', 'Envoyer au loin ou clouer au sol.', 'TECHNIQUES DE PROJECTION (NAGE WAZA)', NULL, NULL, NULL),
('8bee9797-5105-42eb-9c1f-d8c2d60bd82c', 'IRIMI NAGE', 'TECHNIQUES DE PROJECTION (NAGE WAZA)', 'Entrer profondément derrière Uke (dans son angle mort), contrôler sa tête/col, et projeter en renversant son axe arrière.', 'Ne pas "couper la tête" (clothesline). C''est le corps qui avance (Irimi) qui déséquilibre ; le bras guide simplement la chute.', NULL),
('09d49d81-fd77-46e7-9091-0745ec274aef', 'SHIHO NAGE', 'TECHNIQUES DE PROJECTION (NAGE WAZA)', 'Replier le bras de Uke par-dessus son épaule (comme pour porter un sabre) et couper vers le bas.', 'Garder les mains devant son propre front (pas derrière la tête) lors du pivot. Vos hanches font le travail de rotation.', 'Écarter les coudes (perte de puissance).'),
('ca00b301-5cfc-42ad-a93f-7a1eb1aac07f', 'KOTE GAESHI', 'TECHNIQUES DE PROJECTION (NAGE WAZA)', 'Torsion du poignet vers l''extérieur pour déséquilibrer et projeter.', 'Ne regardez pas le poignet. Pliez le poignet de Uke, puis coupez vers son talon opposé pour briser sa structure.', NULL),
('87fe4240-dd98-42e8-83ec-7da6146bcdec', 'TENCHI NAGE', 'TECHNIQUES DE PROJECTION (NAGE WAZA)', 'Une main monte vers le ciel (déséquilibre haut), l''autre coupe vers la terre (déséquilibre bas).', 'C''est une technique de passage. Si vous vous arrêtez, Uke résiste. Il faut traverser Uke.', NULL)
ON CONFLICT (id) DO NOTHING;

-- Link Techniques to Grades (Syllabus) idempotent
INSERT INTO syllabus (grade_id, technique_id) VALUES
('f4e412b0-7e13-41fa-9d5b-7ee33016c264', 'd02cbd84-5c7a-475e-8cb0-03cba90b8c69'),
('f4e412b0-7e13-41fa-9d5b-7ee33016c264', '09d49d81-fd77-46e7-9091-0745ec274aef')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS to protect syllabus data
ALTER TABLE IF EXISTS techniques ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS syllabus ENABLE ROW LEVEL SECURITY;

-- Read access for all authenticated users (adjust to your needs)
DROP POLICY IF EXISTS "Enable read for all users" ON techniques;
CREATE POLICY "Enable read for all users" ON techniques FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable read for all users" ON grades;
CREATE POLICY "Enable read for all users" ON grades FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable read for all users" ON syllabus;
CREATE POLICY "Enable read for all users" ON syllabus FOR SELECT USING (true);

-- Write access reserved to admins
DROP POLICY IF EXISTS "Admins manage techniques" ON techniques;
CREATE POLICY "Admins manage techniques" ON techniques FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admins manage grades" ON grades;
CREATE POLICY "Admins manage grades" ON grades FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admins manage syllabus" ON syllabus;
CREATE POLICY "Admins manage syllabus" ON syllabus FOR ALL USING (is_admin());
