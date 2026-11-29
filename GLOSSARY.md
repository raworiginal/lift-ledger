# Lift Ledger

Lift Ledger tracks progress and consistency in weight-lifting sessions. This glossary defines the terms used across the app, its data, and its UI.

## Training

**Workout**:
A training session recorded on a specific calendar date. A workout is either a draft or completed.
_Avoid_: Session (reserved for login sessions), routine, training day

**Routine**:
A reusable, ordered workout plan with a title, focus, exercises, and up to three alternatives for each exercise. Starting a routine creates a workout prefilled with its planned exercises.
_Avoid_: Template workout, training day

**Draft**:
A workout that has not been finished. A user can have at most one draft at a time.
_Avoid_: In-progress workout, pending workout

**Completed workout**:
A workout the user has finished. Completed workouts appear in history and count toward weekly consistency.
_Avoid_: Finished workout, past workout

**Exercise group**:
One catalog exercise inside a workout, together with the sets logged for it.
_Avoid_: Exercise entry, exercise line

**Set**:
One logged weight and rep count for an exercise group.
_Avoid_: Rep (a rep is one repetition within a set), entry

**Focus**:
A short free-text label for what a workout targets, such as "Push" or "Legs".
_Avoid_: Category, tag, muscle group

**Unit**:
The unit of weight for a workout, either kg or lb. It can't change once the workout has sets.
_Avoid_: System, measurement

**Assistance**:
Weight taken off by a machine or band on an assisted exercise. Entered as a positive amount and stored as a negative weight, so a set of 20 assistance is stored as -20. Shown as "20 lb assist", or "Bodyweight" at zero.
_Avoid_: Negative weight, counterweight, offset

## Exercises

**Catalog**:
The shared list of exercises available to every user. Users pick exercises from it but don't edit it.
_Avoid_: Library, exercise list, database

**Assisted exercise**:
A catalog exercise whose English name contains the word "assisted", such as "Assisted Pull Ups". Its sets hold zero or negative weights (assistance). Every other exercise holds zero or positive weights.
_Avoid_: Machine exercise, assist exercise

**Last time**:
The most recent completed workout that contains a given exercise, and the sets logged in it. Drafts never count.
_Avoid_: Previous, history, last session

## Progress

**Active day**:
A calendar day on which the user has at least one completed workout, judged by the workout date rather than when it was finished.
_Avoid_: Streak day, training day

**Weekly training goal**:
The number of days a user aims to complete workouts in a week. The first goal applies immediately; later changes take effect the following Monday.
_Avoid_: Streak, daily goal

**Weekly consistency chart**:
Bars showing the number of distinct active days in each of the last six completed weeks and the current week. Each past week keeps the goal that was active then.
_Avoid_: Heatmap, activity grid

**Rep range**:
The user's target band of reps per set, from a minimum to a maximum. Applies to every exercise. Defaults to 8 to 12.
_Avoid_: Rep goal, target reps

**Working weight**:
The heaviest weight logged for an exercise in one completed workout. For an assisted exercise, this is the least assistance used.
_Avoid_: Top set, max weight, one-rep max

**Weight step**:
The amount the working weight goes up when the user is ready to progress, in the main unit. Defaults to 5. For an assisted exercise, the working weight moves toward zero assistance and stops at bodyweight.
_Avoid_: Increment, jump, plate size

**Main unit**:
The unit the user trains in by default, either kg or lb. It sets the default unit for new workouts and the unit that suggested weights use.
_Avoid_: Preferred unit, default unit

**Progression status**:
Whether an exercise is ready to add weight, should add reps at the same weight, is below the rep range, or has stalled. Computed from the latest session and the user's current rep range, never stored.
_Avoid_: Level, grade, score
