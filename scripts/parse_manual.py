import re
import uuid
import json

def generate_uuid():
    return str(uuid.uuid4())

def escape_sql_string(s):
    if not s:
        return "NULL"
    return "'" + s.replace("'", "''") + "'"

def parse_manual(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    techniques = []
    grades = []
    current_category = None
    current_technique = None
    
    # Regex patterns
    category_pattern = re.compile(r'^\d+\.\s+(.+)$')
    technique_pattern = re.compile(r'^([A-Z\s]+)\s*(?:\((.+)\))?$') # Matches "IKKYO (Premier Principe)"
    grade_pattern = re.compile(r'^\s*\*\s*(\d+[er]\s*(?:Kyu|Dan).+?)\s*:\s*(.+)$') # Matches "* 6e Kyu... : Description"

    i = 0
    while i < len(lines):
        line = lines[i].strip()
        
        # Skip empty lines
        if not line:
            i += 1
            continue

        # Check for Category (e.g., "5. TECHNIQUES DE CONTRÔLE")
        cat_match = category_pattern.match(line)
        if cat_match:
            # Check if it's the Grades section
            if "SYSTÈME DE GRADES" in line:
                current_category = "GRADES"
            else:
                current_category = cat_match.group(1).strip()
            i += 1
            continue

        # Parsing Grades
        if current_category == "GRADES":
            grade_match = grade_pattern.match(line)
            if grade_match:
                grade_name = grade_match.group(1).strip()
                grade_desc = grade_match.group(2).strip()
                grades.append({
                    "id": generate_uuid(),
                    "name": grade_name,
                    "description": grade_desc
                })
            i += 1
            continue

        # Parsing Techniques
        # We look for lines that are all uppercase (mostly) and start a technique block
        # But wait, the file format is specific. 
        # "IKKYO (Premier Principe)"
        # "  * Technique : ..."
        
        tech_match = technique_pattern.match(line)
        if tech_match and current_category and current_category != "GRADES" and len(line) > 3 and line.isupper() == False: 
             # The regex might be too broad. Let's look for specific structure or just uppercase lines that are not headers.
             # Actually, the technique names in the file are like "IKKYO (Premier Principe)" or "IRIMI NAGE"
             # They are not indented.
             pass

        # Let's try a simpler state machine approach based on the file content I saw.
        # Techniques start with uppercase names.
        if current_category and current_category != "GRADES":
            # Heuristic: Uppercase line, maybe with parens, not starting with * or # or number
            if line[0].isupper() and not line.startswith('*') and not line[0].isdigit() and len(line) > 4:
                # Potential technique
                # Check if next lines have "  * Technique :" or "  * Traduction :"
                is_technique = False
                for k in range(1, 5):
                    if i + k < len(lines) and ("* Technique" in lines[i+k] or "* Traduction" in lines[i+k]):
                        is_technique = True
                        break
                
                if is_technique:
                    tech_name = line
                    tech_desc = ""
                    tech_key_points = ""
                    tech_errors = ""
                    
                    # Advance to parse details
                    j = i + 1
                    while j < len(lines):
                        subline = lines[j].strip()
                        if not subline:
                            j += 1
                            continue
                        
                        if subline[0].isupper() and not subline.startswith('*') and not subline[0].isdigit() and "SECRET" not in subline:
                             # Likely next technique or section, stop
                             # But be careful of "LE MANUEL..." header
                             break
                        
                        if re.match(r'^\d+\.', subline): # New category
                            break

                        if subline.startswith('* Technique'):
                            tech_desc = subline.split(':', 1)[1].strip()
                        elif subline.startswith('* Le Secret'):
                            tech_key_points = subline.split(':', 1)[1].strip()
                        elif subline.startswith('* Erreur courante'):
                            tech_errors = subline.split(':', 1)[1].strip()
                        
                        j += 1
                    
                    techniques.append({
                        "id": generate_uuid(),
                        "name": tech_name,
                        "category": current_category,
                        "description": tech_desc,
                        "key_points": tech_key_points,
                        "common_errors": tech_errors
                    })
                    i = j # Skip processed lines
                    continue

        i += 1

    return techniques, grades

def generate_sql(techniques, grades):
    sql = []
    
    # Create Tables
    sql.append("""
-- Create tables for Course Database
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
""")

    # Insert Grades
    sql.append("-- Insert Grades")
    for idx, grade in enumerate(grades):
        sql.append(f"INSERT INTO grades (id, name, description, order_index) VALUES ('{grade['id']}', {escape_sql_string(grade['name'])}, {escape_sql_string(grade['description'])}, {idx});")

    # Insert Techniques
    sql.append("-- Insert Techniques")
    for tech in techniques:
        sql.append(f"INSERT INTO techniques (id, name, category, description, key_points, common_errors) VALUES ('{tech['id']}', {escape_sql_string(tech['name'])}, {escape_sql_string(tech['category'])}, {escape_sql_string(tech['description'])}, {escape_sql_string(tech['key_points'])}, {escape_sql_string(tech['common_errors'])});")

    # Map techniques to grades (Heuristic based on text)
    # The text says: "* 6e Kyu... : ... Ikkyo, Shiho Nage..."
    # We can try to match technique names in grade descriptions to link them.
    sql.append("-- Link Techniques to Grades (Syllabus)")
    
    for grade in grades:
        grade_desc_lower = grade['description'].lower()
        for tech in techniques:
            # Simple keyword matching
            # Extract main name from technique (e.g. "IKKYO (Premier Principe)" -> "ikkyo")
            tech_simple_name = tech['name'].split('(')[0].strip().lower()
            if tech_simple_name in grade_desc_lower:
                 sql.append(f"INSERT INTO syllabus (grade_id, technique_id) VALUES ('{grade['id']}', '{tech['id']}');")

    return "\n".join(sql)

if __name__ == "__main__":
    manual_path = "/Users/cooringstory/Documents/aikidomanagerpro/Recherche manuel aikido.md"
    output_path = "/Users/cooringstory/Documents/aikidomanagerpro/supabase_syllabus.sql"
    
    try:
        techniques, grades = parse_manual(manual_path)
        sql_content = generate_sql(techniques, grades)
        
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(sql_content)
            
        print(f"Successfully generated SQL with {len(techniques)} techniques and {len(grades)} grades.")
    except Exception as e:
        print(f"Error: {e}")
