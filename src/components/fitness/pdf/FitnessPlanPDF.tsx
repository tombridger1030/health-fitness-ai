"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import type { FitnessAnalysisResult } from "@/lib/types/fitness-analysis";

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#ffffff",
    padding: 40,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2 solid #0ea371",
    paddingBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 10,
    color: "#666666",
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0ea371",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: "1 solid #eaeaea",
  },
  subsectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 4,
    marginTop: 8,
  },
  text: {
    fontSize: 10,
    color: "#333333",
    marginBottom: 3,
    lineHeight: 1.4,
  },
  smallText: {
    fontSize: 9,
    color: "#666666",
    lineHeight: 1.3,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    color: "#666666",
    width: 120,
  },
  value: {
    fontSize: 10,
    color: "#333333",
    flex: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridItem: {
    width: "48%",
    padding: 8,
    backgroundColor: "#fafafa",
    borderRadius: 4,
    marginBottom: 5,
  },
  dayCard: {
    width: "13%",
    padding: 6,
    backgroundColor: "#fafafa",
    borderRadius: 4,
    alignItems: "center",
    marginBottom: 5,
  },
  restDay: {
    backgroundColor: "#dbeafe",
  },
  dayLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#666666",
    marginBottom: 3,
  },
  dayActivity: {
    fontSize: 7,
    color: "#333333",
    textAlign: "center",
  },
  exerciseCard: {
    padding: 8,
    backgroundColor: "#fafafa",
    borderRadius: 4,
    marginBottom: 6,
    borderLeft: "3 solid #0ea371",
  },
  exerciseName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 2,
  },
  exerciseDetails: {
    fontSize: 9,
    color: "#666666",
  },
  workoutDay: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: "#fafafa",
    borderRadius: 4,
  },
  workoutDayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    borderBottom: "1 solid #eaeaea",
    paddingBottom: 6,
  },
  workoutDayTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#333333",
  },
  workoutDayDuration: {
    fontSize: 9,
    color: "#0ea371",
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
    marginTop: 5,
  },
  macroItem: {
    alignItems: "center",
    padding: 8,
    backgroundColor: "#fafafa",
    borderRadius: 4,
    width: "30%",
  },
  macroValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333333",
  },
  macroLabel: {
    fontSize: 8,
    color: "#666666",
    marginTop: 2,
  },
  calorieBox: {
    padding: 10,
    backgroundColor: "#f0fdf4",
    borderRadius: 4,
    alignItems: "center",
    marginBottom: 10,
  },
  calorieValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0ea371",
  },
  calorieLabel: {
    fontSize: 9,
    color: "#666666",
  },
  bulletPoint: {
    fontSize: 10,
    color: "#333333",
    marginLeft: 10,
    marginBottom: 2,
  },
  sportWarmup: {
    padding: 8,
    backgroundColor: "#fff7ed",
    borderRadius: 4,
    marginBottom: 8,
    borderLeft: "3 solid #f97316",
  },
  sportWarmupTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#c2410c",
    marginBottom: 4,
  },
  disclaimer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#fafafa",
    borderRadius: 4,
  },
  disclaimerText: {
    fontSize: 8,
    color: "#999999",
    textAlign: "center",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
  },
  footerText: {
    fontSize: 8,
    color: "#999999",
  },
  pageNumber: {
    fontSize: 8,
    color: "#666666",
  },
});

// PDF Document Component
function FitnessPlanDocument({ result }: { result: FitnessAnalysisResult }) {
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document>
      {/* Page 1: Overview */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Fitness Transformation Plan</Text>
          <Text style={styles.subtitle}>Generated on {dateStr}</Text>
        </View>

        {/* Summary */}
        {result.summary && (
          <View style={styles.section}>
            <Text style={styles.text}>{result.summary}</Text>
          </View>
        )}

        {/* Current Physique */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Physique Assessment</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Body Type:</Text>
            <Text style={styles.value}>{result.currentPhysique.bodyType}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Estimated Body Fat:</Text>
            <Text style={styles.value}>
              {result.currentPhysique.estimatedBodyFat}
            </Text>
          </View>

          <Text style={styles.subsectionTitle}>Muscle Assessment</Text>
          <View style={styles.grid}>
            {Object.entries(result.currentPhysique.muscleAssessment).map(
              ([muscle, assessment]) => (
                <View key={muscle} style={styles.gridItem}>
                  <Text style={styles.label}>
                    {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                  </Text>
                  <Text style={styles.value}>{assessment.development}</Text>
                </View>
              ),
            )}
          </View>

          {result.currentPhysique.strengths.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Strengths</Text>
              {result.currentPhysique.strengths.map((s, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  • {s}
                </Text>
              ))}
            </>
          )}

          {result.currentPhysique.areasToImprove.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Areas to Improve</Text>
              {result.currentPhysique.areasToImprove.map((a, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  • {a}
                </Text>
              ))}
            </>
          )}
        </View>

        {/* Goal Analysis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Goal Analysis</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Target Body Fat:</Text>
            <Text style={styles.value}>
              {result.goalAnalysis.targetBodyFat}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Timeline:</Text>
            <Text style={styles.value}>
              {result.goalAnalysis.estimatedTimeline}
            </Text>
          </View>

          {result.goalAnalysis.primaryGoals.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Primary Goals</Text>
              {result.goalAnalysis.primaryGoals.map((g, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  • {g}
                </Text>
              ))}
            </>
          )}

          {result.goalAnalysis.keyChangesNeeded.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Key Changes Needed</Text>
              {result.goalAnalysis.keyChangesNeeded.map((c, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  • {c}
                </Text>
              ))}
            </>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            AI-generated fitness advice. Consult a professional before starting.
          </Text>
        </View>
      </Page>

      {/* Page 2: Training Program */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Training Program</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Split:</Text>
          <Text style={styles.value}>{result.trainingProgram.split}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Days per Week:</Text>
          <Text style={styles.value}>{result.trainingProgram.daysPerWeek}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Progression:</Text>
          <Text style={styles.value}>
            {result.trainingProgram.progressionStrategy}
          </Text>
        </View>
        {result.trainingProgram.deloadFrequency && (
          <View style={styles.row}>
            <Text style={styles.label}>Deload:</Text>
            <Text style={styles.value}>
              {result.trainingProgram.deloadFrequency}
            </Text>
          </View>
        )}

        {/* Workouts */}
        {result.trainingProgram.workouts.map((workout, idx) => (
          <View key={idx} style={styles.workoutDay} wrap={false}>
            <View style={styles.workoutDayHeader}>
              <Text style={styles.workoutDayTitle}>
                {workout.day} - {workout.focus.join(", ")}
              </Text>
              <Text style={styles.workoutDayDuration}>{workout.duration}</Text>
            </View>
            {workout.exercises.map((ex, exIdx) => (
              <View key={exIdx} style={styles.exerciseCard}>
                <Text style={styles.exerciseName}>{ex.name}</Text>
                <Text style={styles.exerciseDetails}>
                  {ex.sets} sets × {ex.reps} reps
                  {ex.rpe ? ` @ RPE ${ex.rpe}` : ""}
                  {ex.restSeconds ? ` | Rest: ${ex.restSeconds}s` : ""}
                </Text>
                <Text style={styles.smallText}>{ex.whyIncluded}</Text>
              </View>
            ))}
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.pageNumber}>Page 2</Text>
        </View>
      </Page>

      {/* Page 3: Nutrition */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Nutrition Plan</Text>

        <View style={styles.calorieBox}>
          <Text style={styles.calorieValue}>
            {result.nutrition.dailyCalories.toLocaleString()}
          </Text>
          <Text style={styles.calorieLabel}>Daily Calories</Text>
        </View>

        {(result.nutrition.trainingDayCalories ||
          result.nutrition.restDayCalories) && (
          <View style={styles.row}>
            {result.nutrition.trainingDayCalories && (
              <View style={[styles.macroItem, { marginRight: 10 }]}>
                <Text style={styles.macroValue}>
                  {result.nutrition.trainingDayCalories.toLocaleString()}
                </Text>
                <Text style={styles.macroLabel}>Training Days</Text>
              </View>
            )}
            {result.nutrition.restDayCalories && (
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>
                  {result.nutrition.restDayCalories.toLocaleString()}
                </Text>
                <Text style={styles.macroLabel}>Rest Days</Text>
              </View>
            )}
          </View>
        )}

        <Text style={styles.subsectionTitle}>Macronutrients</Text>
        <View style={styles.macroRow}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>
              {result.nutrition.macros.protein}g
            </Text>
            <Text style={styles.macroLabel}>Protein</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>
              {result.nutrition.macros.carbs}g
            </Text>
            <Text style={styles.macroLabel}>Carbs</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>
              {result.nutrition.macros.fat}g
            </Text>
            <Text style={styles.macroLabel}>Fat</Text>
          </View>
        </View>

        {result.nutrition.mealTiming &&
          result.nutrition.mealTiming.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Meal Timing</Text>
              {result.nutrition.mealTiming.map((meal, i) => (
                <View key={i} style={styles.gridItem}>
                  <Text style={styles.label}>{meal.timing}</Text>
                  <Text style={styles.smallText}>{meal.description}</Text>
                  {meal.macroFocus && (
                    <Text style={[styles.smallText, { color: "#0ea371" }]}>
                      {meal.macroFocus}
                    </Text>
                  )}
                </View>
              ))}
            </>
          )}

        {result.nutrition.supplements &&
          result.nutrition.supplements.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Supplements</Text>
              {result.nutrition.supplements.map((supp, i) => (
                <View key={i} style={styles.gridItem}>
                  <Text style={styles.label}>
                    {supp.name} - {supp.dosage}
                  </Text>
                  <Text style={styles.smallText}>When: {supp.timing}</Text>
                  <Text style={styles.smallText}>{supp.reason}</Text>
                </View>
              ))}
            </>
          )}

        {result.nutrition.hydrationTarget && (
          <View style={styles.row}>
            <Text style={styles.label}>Hydration Target:</Text>
            <Text style={styles.value}>{result.nutrition.hydrationTarget}</Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.pageNumber}>Page 3</Text>
        </View>
      </Page>

      {/* Page 4: Schedule & Recovery */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Weekly Schedule</Text>
        <View style={[styles.grid, { justifyContent: "space-between" }]}>
          {result.weeklySchedule.map((day, idx) => (
            <View
              key={idx}
              style={
                day.isRestDay
                  ? [styles.dayCard, styles.restDay]
                  : styles.dayCard
              }
            >
              <Text style={styles.dayLabel}>{day.day.slice(0, 3)}</Text>
              <Text style={styles.dayActivity}>
                {day.isRestDay ? "Rest" : day.activity}
              </Text>
              {day.duration && (
                <Text style={[styles.smallText, { marginTop: 2 }]}>
                  {day.duration}
                </Text>
              )}
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Recovery Plan</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Sleep Target:</Text>
          <Text style={styles.value}>{result.recovery.sleepTarget}</Text>
        </View>

        {result.recovery.restDays && result.recovery.restDays.length > 0 && (
          <View style={styles.row}>
            <Text style={styles.label}>Rest Days:</Text>
            <Text style={styles.value}>
              {result.recovery.restDays.join(", ")}
            </Text>
          </View>
        )}

        {result.recovery.protocols && result.recovery.protocols.length > 0 && (
          <>
            <Text style={styles.subsectionTitle}>Recovery Protocols</Text>
            {result.recovery.protocols.map((p, i) => (
              <Text key={i} style={styles.bulletPoint}>
                • {p}
              </Text>
            ))}
          </>
        )}

        {result.recovery.warmupRoutine &&
          result.recovery.warmupRoutine.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Gym Warm-up Routine</Text>
              {result.recovery.warmupRoutine.map((step, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  {i + 1}. {step}
                </Text>
              ))}
            </>
          )}

        {result.recovery.cooldownRoutine &&
          result.recovery.cooldownRoutine.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Cool-down Routine</Text>
              {result.recovery.cooldownRoutine.map((step, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  {i + 1}. {step}
                </Text>
              ))}
            </>
          )}

        {result.recovery.injuryPrevention &&
          result.recovery.injuryPrevention.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>Injury Prevention</Text>
              {result.recovery.injuryPrevention.map((tip, i) => (
                <Text key={i} style={styles.bulletPoint}>
                  • {tip}
                </Text>
              ))}
            </>
          )}

        {/* Sport-Specific Warmups */}
        {result.recovery.sportWarmups &&
          result.recovery.sportWarmups.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Sport-Specific Warmups</Text>
              {result.recovery.sportWarmups.map((warmup, i) => (
                <View key={i} style={styles.sportWarmup}>
                  <Text style={styles.sportWarmupTitle}>
                    {warmup.sport} Warmup ({warmup.duration})
                  </Text>
                  {warmup.exercises.map((ex, j) => (
                    <Text key={j} style={styles.bulletPoint}>
                      {j + 1}. {ex}
                    </Text>
                  ))}
                  {warmup.notes && (
                    <Text
                      style={[
                        styles.smallText,
                        { marginTop: 4, fontStyle: "italic" },
                      ]}
                    >
                      {warmup.notes}
                    </Text>
                  )}
                </View>
              ))}
            </>
          )}

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            This is AI-generated advice for informational purposes only. Always
            consult a certified personal trainer or physician before starting a
            new fitness program.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.pageNumber}>Page 4</Text>
        </View>
      </Page>
    </Document>
  );
}

// Export function to generate PDF blob
export async function generateFitnessPDF(
  result: FitnessAnalysisResult,
): Promise<Blob> {
  return await pdf(<FitnessPlanDocument result={result} />).toBlob();
}

export { FitnessPlanDocument };
