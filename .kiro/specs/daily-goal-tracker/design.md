# Design Document

## Overview

The Daily Goal Tracker is a client-side web application built with HTML, CSS, and vanilla JavaScript. It uses the browser's localStorage API for data persistence, ensuring users can track their goals, points, and streaks across sessions without requiring a backend server. The application follows a component-based architecture with clear separation between data management, business logic, and UI rendering.

## Architecture

The application follows a Model-View-Controller (MVC) pattern adapted for client-side JavaScript:

- **Model Layer**: Manages data structures for goals, user progress, points, and rewards
- **Storage Layer**: Handles persistence to/from localStorage with serialization
- **Controller Layer**: Implements business logic for goal completion, point calculation, streak tracking, and reward unlocking
- **View Layer**: Renders UI components and handles user interactions

### Technology Stack

- **HTML5**: Semantic markup for structure
- **CSS3**: Styling with flexbox/grid for responsive layout
- **Vanilla JavaScript (ES6+)**: Application logic without frameworks
- **localStorage API**: Client-side data persistence
- **fast-check**: Property-based testing library for JavaScript

## Components and Interfaces

### Data Models

```javascript
// Goal model
interface Goal {
  id: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  completedAt: Date | null;
  pointValue: number;
}

// User progress model
interface UserProgress {
  totalPoints: number;
  weeklyPoints: number;
  currentStreak: number;
  lastCompletionDate: Date | null;
  weekStartDate: Date;
}

// Reward model
interface Reward {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  unlocked: boolean;
}

// Application state
interface AppState {
  goals: Goal[];
  progress: UserProgress;
  rewards: Reward[];
}
```

### Core Components

#### GoalManager
Responsible for CRUD operations on goals:
- `createGoal(description: string): Goal`
- `deleteGoal(goalId: string): void`
- `toggleGoalCompletion(goalId: string): void`
- `getTodaysGoals(): Goal[]`
- `getCompletionPercentage(): number`

#### PointsManager
Handles point calculations and tracking:
- `awardPoints(amount: number): void`
- `deductPoints(amount: number): void`
- `getTotalPoints(): number`
- `getWeeklyPoints(): number`
- `resetWeeklyPoints(): void`

#### StreakManager
Manages streak tracking logic:
- `updateStreak(hasCompletedGoal: boolean): void`
- `getCurrentStreak(): number`
- `checkAndResetStreak(): void`

#### RewardManager
Handles reward unlocking and display:
- `checkRewardUnlocks(): void`
- `getAvailableRewards(): Reward[]`
- `getUnlockedRewards(): Reward[]`

#### StorageManager
Manages localStorage operations:
- `saveState(state: AppState): void`
- `loadState(): AppState | null`
- `clearState(): void`

#### UIController
Coordinates UI updates and user interactions:
- `renderGoals(): void`
- `renderProgressBar(): void`
- `renderPoints(): void`
- `renderStreak(): void`
- `renderRewards(): void`
- `handleGoalCreation(event): void`
- `handleGoalToggle(goalId): void`
- `handleGoalDeletion(goalId): void`

## Data Models

### Goal Structure
Each goal contains:
- Unique identifier (UUID)
- Description text
- Completion status (boolean)
- Creation timestamp
- Completion timestamp (nullable)
- Point value (default: 10 points per goal)

### User Progress Structure
Tracks:
- Total lifetime points
- Points earned in current week
- Current streak count
- Last completion date for streak validation
- Week start date for weekly reset logic

### Reward Structure
Defines:
- Unique identifier
- Reward name (e.g., "30 Minutes Relaxation Time")
- Description of the reward
- Points required to unlock
- Unlock status

### Storage Format
Data is serialized to JSON and stored in localStorage under key `dailyGoalTracker`:
```javascript
{
  "goals": [...],
  "progress": {...},
  "rewards": [...]
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Goal creation adds to list
*For any* valid (non-empty) goal description, creating a goal should result in the goal list length increasing by one and the new goal appearing in the list.
**Validates: Requirements 1.1**

### Property 2: Whitespace-only goals are rejected
*For any* string composed entirely of whitespace characters, attempting to create a goal should be rejected, and the goal list should remain unchanged.
**Validates: Requirements 1.4**

### Property 3: Goal deletion removes from list
*For any* goal list and any goal in that list, deleting the goal should result in it no longer appearing in the list and the list length decreasing by one.
**Validates: Requirements 1.5**

### Property 4: Completion toggle changes status
*For any* goal, toggling its completion status should result in the completed field changing from false to true or true to false.
**Validates: Requirements 1.3**

### Property 5: Completing goals awards points
*For any* goal with a point value, marking it as complete should increase the user's total points by exactly that point value.
**Validates: Requirements 2.1**

### Property 6: Point operations are reversible
*For any* goal, completing then uncompleting it should return the user's point total to its original value (round trip property).
**Validates: Requirements 2.4**

### Property 7: Progress percentage reflects completion ratio
*For any* goal list, the progress percentage should equal (number of completed goals / total goals) * 100, with edge cases: 0% for empty lists and 100% for all completed.
**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 8: Completing goals increments streak
*For any* streak count, when at least one goal is completed on a day and the previous day had completions, the streak should increment by one.
**Validates: Requirements 4.1**

### Property 9: No completions resets streak
*For any* streak count, when no goals are completed on a day, the streak should reset to zero.
**Validates: Requirements 4.2**

### Property 10: Rewards unlock at threshold
*For any* reward with a points requirement, when weekly points reach or exceed that requirement, the reward should be marked as unlocked.
**Validates: Requirements 5.1**

### Property 11: Week reset clears weekly points
*For any* weekly points total, when a new week begins, the weekly points should reset to zero while total points remain unchanged.
**Validates: Requirements 5.4**

### Property 12: Storage round trip preserves state
*For any* application state (goals, progress, rewards), serializing to storage then deserializing should produce an equivalent state with all data intact.
**Validates: Requirements 6.1, 6.3**

### Property 13: Storage errors are handled gracefully
*For any* storage operation that fails, the system should catch the error, maintain current state, and return an error indicator without crashing.
**Validates: Requirements 6.4**

### Property 14: Goal rendering includes all required data
*For any* goal list, the rendered output should contain each goal's description and completion status.
**Validates: Requirements 1.2**

### Property 15: UI state consistency after actions
*For any* state-changing action (create, complete, delete goal), all UI components (goals list, progress bar, points display, streak display) should reflect the updated state.
**Validates: Requirements 7.4**

## Error Handling

### Input Validation
- Goal descriptions must be non-empty and contain at least one non-whitespace character
- Invalid inputs should be rejected with clear error messages
- UI should prevent submission of invalid data where possible

### Storage Errors
- Wrap all localStorage operations in try-catch blocks
- Handle QuotaExceededError when storage is full
- Provide fallback behavior when localStorage is unavailable (private browsing)
- Display user-friendly error messages for storage failures

### Data Integrity
- Validate data structure when loading from storage
- Handle corrupted or invalid stored data gracefully
- Provide data migration logic if schema changes in future versions
- Use default values when stored data is missing or invalid

### Date/Time Handling
- Handle timezone changes correctly for streak tracking
- Account for daylight saving time transitions
- Validate date calculations for week boundaries
- Handle edge cases like midnight transitions

## Testing Strategy

### Unit Testing
The application will use a standard JavaScript testing framework (Jest or Vitest) for unit tests:

- **Goal Management**: Test goal creation, deletion, and completion toggling with specific examples
- **Points Calculation**: Test point awarding and deduction with known values
- **Streak Logic**: Test streak increment/reset with specific day sequences
- **Reward Unlocking**: Test reward unlock conditions with specific point thresholds
- **Storage Operations**: Test serialization/deserialization with sample data
- **Edge Cases**: Test empty states, boundary values, and error conditions

### Property-Based Testing
The application will use **fast-check** for property-based testing to verify universal properties:

- **Configuration**: Each property test should run a minimum of 100 iterations
- **Tagging**: Each property-based test must include a comment tag in the format: `**Feature: daily-goal-tracker, Property {number}: {property_text}**`
- **Coverage**: Each correctness property listed above must be implemented as a single property-based test
- **Generators**: Create smart generators for goals, user progress, and rewards that produce valid random test data
- **Shrinking**: Leverage fast-check's shrinking to find minimal failing examples

### Integration Testing
- Test complete user workflows (create goal → complete → earn points → unlock reward)
- Test data persistence across simulated sessions
- Test UI updates in response to state changes
- Test day/week transition logic with time manipulation

### Testing Approach
- Write implementation code first, then add corresponding tests
- Use property-based tests to verify correctness across many random inputs
- Use unit tests to verify specific examples and edge cases
- Both testing approaches are complementary and provide comprehensive coverage
- Property tests catch general correctness issues, unit tests catch specific bugs

## Implementation Notes

### Responsive Design
- Use CSS Grid for main layout structure
- Use Flexbox for component-level layouts
- Implement mobile-first design approach
- Use CSS media queries for breakpoints (mobile: <640px, tablet: 640-1024px, desktop: >1024px)

### Performance Considerations
- Minimize DOM manipulations by batching updates
- Use event delegation for goal list interactions
- Debounce storage operations if needed
- Keep data structures simple for fast serialization

### Accessibility
- Use semantic HTML elements (button, input, section, etc.)
- Provide ARIA labels for interactive elements
- Ensure keyboard navigation works for all features
- Maintain sufficient color contrast for readability

### Future Enhancements
- Add goal categories or tags
- Implement custom point values per goal
- Add goal scheduling for specific days
- Include data export/import functionality
- Add charts for progress visualization over time
