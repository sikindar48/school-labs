# VLab Expanded Simulations Specification
## Physics, Chemistry & Mathematics for AP State & CBSE Curriculum

**Target:** Andhra Pradesh Board + CBSE Classes 9-12  
**Version:** 2.0 - Multi-Subject Expansion  
**Date:** June 2025

---

## 1. PHYSICS SIMULATIONS (Already Specified)

### 1.1 Pendulum Motion (Class 9)
- **Curriculum:** NCERT Class 9 Physics Ch 8, AP Board Physics
- **Status:** Specified in original BRD

### 1.2 Projectile Motion (Class 11)
- **Curriculum:** NCERT Class 11 Physics Ch 4
- **Status:** Specified in original BRD

### 1.3 Ohm's Law & Circuit Simulation (Class 10)
- **Curriculum:** NCERT Class 10 Physics Ch 12
- **Status:** Specified in original BRD

### 1.4 **NEW: Laws of Motion - Friction & Inclined Plane (Class 9)**
- **Curriculum:** NCERT Class 9 Physics Ch 9, AP Board
- **Objective:** Study the relationship between friction force, normal force, and angle of incline
- **Variables:**
  - Mass of block: 100g - 2kg
  - Angle of incline: 0° - 60°
  - Surface type: Wood, Glass, Steel (different μ)
  - Applied force: 0N - 50N
- **Calculations:**
  - Normal force: N = mg cos(θ)
  - Friction force: f = μN
  - Net force: F_net = mg sin(θ) - f
  - Acceleration: a = F_net / m
- **Visualization:** Block sliding down ramp with force vectors, speed indicator

### 1.5 **NEW: Archimedes Principle - Buoyancy (Class 9)**
- **Curriculum:** NCERT Class 9 Physics Ch 10
- **Objective:** Verify Archimedes' principle for objects in water
- **Variables:**
  - Object volume: 10cm³ - 500cm³
  - Object density: 0.5 g/cm³ - 8 g/cm³
  - Fluid: Water, Salt water, Oil
- **Calculations:**
  - Buoyant force: F_b = ρ_fluid × V_immersed × g
  - Weight: W = m × g
  - Net force: F_net = W - F_b (sinks if >0, floats if ≤0)
- **Visualization:** Object in beaker with water level rising, spring scale showing weight

---

## 2. CHEMISTRY SIMULATIONS (NEW)

### 2.1 Acid-Base Reactions & pH Indicator (Class 10)
- **Curriculum:** NCERT Class 10 Chemistry Ch 2, AP Board Chemistry
- **Objective:** Observe pH changes when acids react with bases, test with indicators
- **CBSE Lab Manual:** Experiment to study pH of various solutions

#### Interactive Elements:
- **Reagent Selection:**
  - Acids: HCl (0.1M - 1M), H₂SO₄, CH₃COOH (acetic acid)
  - Bases: NaOH (0.1M - 1M), KOH, Ca(OH)₂
  - Indicators: Litmus, Phenolphthalein, Methyl orange, Universal indicator
- **Droppers:** Click to add drops to test tube (visual liquid mixing)
- **pH Meter:** Real-time pH display (0-14 scale)

#### Chemistry Model:
```
Neutralization: HCl + NaOH → NaCl + H₂O
pH calculation: pH = -log₁₀[H⁺]
For strong acid + strong base: pH at equivalence point = 7
For weak acid + strong base: pH > 7
```

#### Visual Simulation:
- Beaker with liquid changing color based on pH
- Red (acidic) → Green (neutral) → Blue (basic)
- Bubbling animation when CO₂ is produced
- Temperature gauge (exothermic reactions)

#### Observation Sheet:
| Solution | Initial pH | Drops Added | Final pH | Color Change | Inference |
|----------|-----------|-------------|----------|--------------|-----------|
| HCl + Litmus | 2 | 10 drops NaOH | 7 | Red → Purple | Neutralization |

#### Assessment Questions:
1. When phenolphthalein is added to NaOH solution, what color appears? [MCQ: Colorless / Pink* / Yellow / Blue]
2. The pH of pure water at 25°C is: [Numeric: 7.0]
3. If 25ml of 0.1M HCl is neutralized by NaOH, how many moles of NaOH are needed? [Numeric: 0.0025 mol]

---

### 2.2 Chemical Reactions - Types of Reactions (Class 10)
- **Curriculum:** NCERT Class 10 Chemistry Ch 1, AP Board
- **Objective:** Observe and classify chemical reactions by type

#### Reaction Types with Visual Simulations:

**A. Combination Reaction**
- **Example:** 2Mg + O₂ → 2MgO
- **Visual:** Magnesium ribbon burning with bright white light
- **Controls:** Oxygen concentration (10%-100%), Temperature
- **Observation:** Intense heat, white ash formation

**B. Decomposition Reaction**
- **Example:** 2H₂O₂ → 2H₂O + O₂ (with MnO₂ catalyst)
- **Visual:** Hydrogen peroxide in flask with bubbles forming
- **Test:** Glowing splint reignites in oxygen
- **Controls:** H₂O₂ concentration, catalyst amount

**C. Displacement Reaction**
- **Example:** Zn + CuSO₄ → ZnSO₄ + Cu
- **Visual:** Blue copper sulfate solution turns colorless, brown copper deposits on zinc
- **Reactivity Series:** Students can test different metals (Mg, Zn, Fe, Cu, Ag)
- **Controls:** Metal type, salt concentration

**D. Double Displacement Reaction**
- **Example:** AgNO₃ + NaCl → AgCl↓ + NaNO₃
- **Visual:** White precipitate forms immediately
- **Controls:** Concentration of both solutions
- **Observation:** Precipitate formation, color change

#### Interactive Features:
- Drag-and-drop reactants into reaction vessel
- Real-time animation of reaction progress
- Energy bar (exothermic vs endothermic)
- Equation balancing challenge

---

### 2.3 Metals & Non-Metals Reactions (Class 10)
- **Curriculum:** NCERT Class 10 Chemistry Ch 3
- **Objective:** Study reactions of metals with acids, bases, and oxygen

#### Experiments:

**A. Metal + Acid Reaction**
```
Zn + 2HCl → ZnCl₂ + H₂↑
```
- **Visual:** Zinc granules in test tube with HCl, hydrogen bubbles rise
- **Gas test:** Pop sound with burning splint (H₂ identification)
- **Variables:** Metal type (Zn, Mg, Fe, Cu), acid type (HCl, H₂SO₄)
- **Reactivity order:** Mg > Zn > Fe > Cu (Cu doesn't react)

**B. Metal + Oxygen (Combustion)**
```
4Na + O₂ → 2Na₂O
```
- **Visual:** Metal burning with characteristic flame color
- **Flame colors:** Na (yellow), K (violet), Ca (brick red), Cu (blue-green)
- **Variables:** Metal type, oxygen concentration

**C. Reaction with Water**
```
2Na + 2H₂O → 2NaOH + H₂↑
```
- **Visual:** Sodium floating on water, violent reaction, fizzing
- **Variables:** Metal type (Na, Ca, Mg), water temperature

#### Safety Warnings (displayed):
- "Sodium reacts violently with water - never attempt at home"
- "Wear safety goggles when handling acids"

---

### 2.4 **NEW: Titration - Acid-Base Neutralization (Class 12)**
- **Curriculum:** NCERT Class 12 Chemistry Ch 3, CBSE Practical
- **Objective:** Determine unknown concentration using titration

#### Interactive Simulation:
- **Burette:** Click to release drops (0.1ml increments)
- **Conical Flask:** Contains unknown acid + indicator
- **Indicator:** Phenolphthalein (colorless → pink at endpoint)
- **Auto-calculate:** Molarity from volume data using n₁V₁ = n₂V₂

#### Procedure:
1. Fill burette with 0.1M NaOH (known concentration)
2. Add 25ml unknown HCl to flask
3. Add 2 drops phenolphthalein
4. Titrate drop-by-drop until pink color persists (endpoint)
5. Record burette reading (initial and final)
6. Calculate unknown concentration

#### Real-time Features:
- pH curve graph plots as you titrate
- Endpoint detection (color change persists for 30 seconds)
- Titration curve shows equivalence point

---

## 3. MATHEMATICS SIMULATIONS (NEW)

### 3.1 Geometric Constructions - Interactive Compass & Ruler (Class 9)
- **Curriculum:** NCERT Class 9 Maths Ch 11, AP Board Mathematics Ch 13
- **Objective:** Master geometric constructions without physical tools

#### Construction Types:

**A. Bisecting an Angle**
- **Tools:** Virtual compass, straightedge, pencil
- **Steps:**
  1. Draw angle ∠ABC
  2. With B as center, draw arc cutting BA at P and BC at Q
  3. With P and Q as centers, draw intersecting arcs at R
  4. Draw ray BR (angle bisector)
- **Verification:** Measure both resulting angles (should be equal)

**B. Perpendicular Bisector of Line Segment**
- **Given:** Line segment AB
- **Construction:** Find midpoint M such that AM = MB and PM ⟂ AB
- **Auto-check:** Software verifies construction accuracy

**C. Constructing Triangles**
- **Given:** Three sides (SSS), Two sides + included angle (SAS), etc.
- **Challenge:** Construct with minimum steps
- **Scoring:** Fewer construction marks = higher score

#### Interactive Canvas:
- Click-and-drag compass (adjustable radius)
- Snap-to-grid option for precision
- Undo/Redo construction steps
- Angle/distance measurement tools
- Export construction as image

#### Assessment:
- Construct angle of 60° using only compass and ruler
- Construct triangle with sides 5cm, 6cm, 7cm
- Construct perpendicular from external point to line

---

### 3.2 Algebraic Equations - Linear & Quadratic Visualizer (Class 10)
- **Curriculum:** NCERT Class 10 Maths Ch 4 (Quadratic), AP Board
- **Objective:** Visualize solutions to equations graphically

#### Linear Equations (Class 9-10):
```
ax + by + c = 0
```
- **Interactive:**
  - Sliders for a, b, c coefficients
  - Graph updates in real-time
  - Shows x-intercept, y-intercept, slope
- **Two-variable system:**
  - Plot two lines: a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0
  - Intersection point = solution
  - Cases: Unique solution, No solution (parallel), Infinite solutions (coincident)

#### Quadratic Equations (Class 10):
```
ax² + bx + c = 0
```
- **Interactive Parabola:**
  - Sliders for a, b, c
  - Parabola shape changes in real-time
  - Vertex shown: (-b/2a, f(-b/2a))
  - Roots marked where parabola crosses x-axis

**Discriminant Visualization:**
- Δ = b² - 4ac
- Δ > 0: Two distinct real roots (parabola crosses x-axis twice) - show in green
- Δ = 0: One repeated root (parabola touches x-axis) - show in orange
- Δ < 0: No real roots (parabola doesn't touch x-axis) - show in red

#### Solving Methods Demonstrated:
1. **Factorization:** Animated split into factors
2. **Quadratic Formula:** Step-by-step substitution
3. **Completing the Square:** Visual transformation
4. **Graphical Method:** Find roots from graph

#### Practice Problems:
- Given graph, identify coefficients
- Given equation, predict number of roots
- Find roots for: x² - 5x + 6 = 0 [Answer: x = 2 or 3]

---

### 3.3 Coordinate Geometry - Plotting & Distance (Class 10)
- **Curriculum:** NCERT Class 10 Maths Ch 7, AP Board
- **Objective:** Plot points, calculate distance, find midpoint, determine slopes

#### Interactive Cartesian Plane:
- Click to plot points A(x₁, y₁) and B(x₂, y₂)
- Auto-calculate:
  - Distance: d = √[(x₂-x₁)² + (y₂-y₁)²]
  - Midpoint: M = ((x₁+x₂)/2, (y₁+y₂)/2)
  - Slope: m = (y₂-y₁)/(x₂-x₁)
  - Section formula for internal division

#### Visualizations:
- Triangle area using coordinates: ½|x₁(y₂-y₃) + x₂(y₃-y₁) + x₃(y₁-y₂)|
- Collinearity check (three points on same line)
- Equation of line through two points

#### Practice Scenarios:
1. Find distance between A(2,3) and B(5,7) [Answer: 5 units]
2. Find coordinates of point dividing AB in ratio 2:3
3. Show that points (1,2), (3,6), (5,10) are collinear

---

### 3.4 Trigonometry - Unit Circle & Ratios (Class 10)
- **Curriculum:** NCERT Class 10 Maths Ch 8, AP Board
- **Objective:** Understand trigonometric ratios using unit circle

#### Interactive Unit Circle:
- Angle slider: 0° to 360°
- Point P moves on circle as angle changes
- Triangle formed: Origin-O, Point on circle-P, Projection on x-axis-M

**Visual Ratios:**
```
sin θ = y-coordinate of P (opposite/hypotenuse)
cos θ = x-coordinate of P (adjacent/hypotenuse)
tan θ = sin θ / cos θ
```

#### Right Triangle Visualizer:
- Adjustable angle (0° - 90°)
- Shows opposite, adjacent, hypotenuse sides
- Live calculation of all 6 ratios:
  - sin, cos, tan, cosec, sec, cot

#### Special Angles Table (Auto-filled):
| Angle | 0° | 30° | 45° | 60° | 90° |
|-------|-----|-----|-----|-----|-----|
| sin   | 0   | 1/2 | 1/√2| √3/2| 1   |
| cos   | 1   | √3/2| 1/√2| 1/2 | 0   |
| tan   | 0   | 1/√3| 1   | √3  | ∞   |

#### Applications:
- Height and Distance problems
- Given: Tower height = 50m, angle of elevation = 30°
- Find: Distance from base = 50/tan(30°) = 50√3 m

---

### 3.5 Statistics - Data Visualization & Central Tendency (Class 10)
- **Curriculum:** NCERT Class 10 Maths Ch 14
- **Objective:** Calculate mean, median, mode from grouped/ungrouped data

#### Interactive Data Entry:
- Enter data set (up to 50 values) or upload CSV
- Choose grouped or ungrouped data

**Ungrouped Data:**
- Input: 5, 8, 10, 8, 12, 15, 8, 20
- Auto-calculate:
  - Mean: (Sum of observations) / n
  - Median: Middle value when arranged
  - Mode: Most frequent value (8 in this case)
  - Range: Max - Min

**Grouped Data (Frequency Distribution):**
| Class Interval | Frequency | Class Mark | f × x |
|----------------|-----------|------------|-------|
| 0-10           | 5         | 5          | 25    |
| 10-20          | 8         | 15         | 120   |
| 20-30          | 12        | 25         | 300   |

Mean = Σ(f×x) / Σf

#### Visual Representations:
- **Histogram:** Bar chart with class intervals
- **Frequency Polygon:** Line graph connecting midpoints
- **Cumulative Frequency Curve (Ogive):** For median calculation
- **Pie Chart:** For categorical data

#### Practice:
- Given frequency distribution, find mean
- From ogive, estimate median and quartiles
- Compare mean, median, mode for skewed data

---

## 4. BIOLOGY SIMULATIONS (Future Phase)

### 4.1 Cell Structure - Plant vs Animal Cell (Class 9)
### 4.2 Human Digestive System (Class 10)
### 4.3 Photosynthesis Process (Class 10)
### 4.4 Blood Circulation & Heart (Class 10)

---

## 5. SIMULATION PRIORITIES FOR DEVELOPMENT

### Phase 1 (Current): Physics Only
- Pendulum ✓
- Projectile Motion ✓
- Ohm's Law ✓

### Phase 2 (Next 3 months): Chemistry
1. Acid-Base pH Indicator (HIGH PRIORITY - most requested)
2. Types of Chemical Reactions (Combination, Decomposition, Displacement)
3. Metals Reactions (with acids, oxygen)

### Phase 3 (6 months): Mathematics
1. Geometric Constructions (high engagement, visual)
2. Quadratic Equations Visualizer
3. Trigonometry Unit Circle

### Phase 4 (9 months): Advanced
1. Physics: Friction & Inclined Plane, Buoyancy
2. Chemistry: Titration
3. Mathematics: Coordinate Geometry, Statistics
4. Biology: Cell structure, Digestive system

---

## 6. CURRICULUM MAPPING - ANDHRA PRADESH BOARD

### Class 9 AP Board Science Topics Covered:
- **Physics:** Motion (Pendulum), Laws of Motion (Friction), Gravitation (Buoyancy)
- **Chemistry:** Atoms & Molecules, Chemical Reactions (all 4 types), Acids/Bases/Salts
- **Biology:** (Future) Cell structure, Tissues

### Class 10 AP Board Science Topics Covered:
- **Physics:** Electricity (Ohm's Law), Light (Reflection/Refraction)
- **Chemistry:** Metals & Non-metals, Chemical reactions, Acids/Bases (pH)
- **Biology:** (Future) Life processes, Human systems

### Class 9-10 AP Board Mathematics Topics Covered:
- **Algebra:** Linear equations, Quadratic equations, Polynomials
- **Geometry:** Constructions (angle bisector, perpendicular), Triangles, Coordinate geometry
- **Trigonometry:** Ratios, Unit circle, Heights & Distances
- **Statistics:** Mean, Median, Mode, Frequency distribution

---

## 7. TECHNICAL IMPLEMENTATION NOTES

### Common Simulation Framework:
```typescript
interface Simulation {
  id: string;
  subject: 'physics' | 'chemistry' | 'mathematics' | 'biology';
  gradeLevel: '9' | '10' | '11' | '12';
  title: string;
  curriculum: string[]; // ['NCERT-10-Ch12', 'AP-Board-10']
  inputs: InputControl[];
  outputs: OutputDisplay[];
  assessment: Question[];
  observationSheet: ObservationField[];
}
```

### Chemistry-Specific Requirements:
- **Color animations** for pH changes (CSS filters + Canvas)
- **Particle animations** for molecular reactions (lightweight 2D sprites)
- **Gas bubbles** using Canvas particle system
- **Safety warnings** prominently displayed

### Mathematics-Specific Requirements:
- **SVG-based** graphs for crisp rendering at any zoom
- **MathJax** or KaTeX for equation rendering
- **Interactive sliders** with numeric input fallback
- **Export to image** feature for constructions
- **Step-by-step solver** with animated transitions

---

## 8. ASSESSMENT QUESTION TYPES

### For Chemistry Simulations:
1. **Observation-based:** "What color did the solution turn?" [MCQ]
2. **Equation balancing:** "Balance: Fe + O₂ → Fe₂O₃" [Fill blanks]
3. **Calculation:** "Calculate moles of NaOH used" [Numeric]
4. **Classification:** "What type of reaction is this?" [MCQ: Combination/Decomposition/etc]

### For Mathematics Simulations:
1. **Construction verification:** "Is your angle bisector correct?" [Auto-graded: Yes/No]
2. **Graph reading:** "What are the roots of this parabola?" [Numeric: two answers]
3. **Formula application:** "Calculate distance between points" [Numeric with steps]
4. **Concept:** "What is the discriminant?" [MCQ or Numeric]

---

## 9. LOCALIZATION NOTES

### Language Support (Future):
- English (primary)
- Telugu (for AP state students)
- Hindi (for CBSE students)

### Regional Customization:
- AP Board students see "AP Board" badge
- CBSE students see "NCERT" curriculum reference
- Different experiment numbering per board

---

## TOTAL SIMULATION COUNT:
- **Physics:** 5 simulations (3 done + 2 new)
- **Chemistry:** 4 simulations (all new)
- **Mathematics:** 5 simulations (all new)
- **Biology:** 4 simulations (future)

**TOTAL MVP TARGET:** 14 interactive simulations covering core practicals for Class 9-10

---

**End of Expanded Specification**  
Ready for Kiro AI Agent implementation.
