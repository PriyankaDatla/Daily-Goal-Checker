// Property-based tests for StorageManager
// Note: This file requires Jest and fast-check to be installed
// Run: npm install (if npm is available)
// Or use the manual test runner below

import { StorageManager } from './storage.js';
import { AppState, Goal, UserProgress, Reward } from './models.js';

// Mock localStorage for testing
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString(); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
    };
})();

global.localStorage = localStorageMock;

// Manual test runner for environments without Jest
function runManualTests() {
    console.log('Running Storage Property Tests...\n');
    
    // Test Property 12
    testStorageRoundTrip();
    
    console.log('\nAll manual tests completed!');
}

function testStorageRoundTrip() {
    console.log('Testing Property 12: Storage round trip preserves state');
    localStorage.clear();
    
    // Create test state
    const state = new AppState();
    state.goals.push(new Goal('Test goal 1', 10));
    state.goals.push(new Goal('Test goal 2', 15));
    state.goals[0].completed = true;
    state.progress.totalPoints = 100;
    state.progress.weeklyPoints = 50;
    state.progress.currentStreak = 5;
    
    // Save and load
    const saveResult = StorageManager.saveState(state);
    console.log('  Save result:', saveResult.success ? 'SUCCESS' : 'FAILED');
    
    const loadResult = StorageManager.loadState();
    console.log('  Load result:', loadResult.success ? 'SUCCESS' : 'FAILED');
    
    // Verify
    const loaded = loadResult.state;
    const goalsMatch = loaded.goals.length === state.goals.length;
    const pointsMatch = loaded.progress.totalPoints === state.progress.totalPoints;
    const streakMatch = loaded.progress.currentStreak === state.progress.currentStreak;
    
    console.log('  Goals preserved:', goalsMatch ? 'PASS' : 'FAIL');
    console.log('  Points preserved:', pointsMatch ? 'PASS' : 'FAIL');
    console.log('  Streak preserved:', streakMatch ? 'PASS' : 'FAIL');
}

// Check if running in Jest environment
if (typeof describe === 'undefined') {
    // Run manual tests
    runManualTests();
} else {
    // Run Jest tests
    describe('StorageManager Property Tests', () => {
        beforeEach(() => {
            localStorage.clear();
        });

    /**
     * **Feature: daily-goal-tracker, Property 12: Storage round trip preserves state**
     * **Validates: Requirements 6.1, 6.3**
     * 
     * For any application state (goals, progress, rewards), 
     * serializing to storage then deserializing should produce an equivalent state 
     * with all data intact.
     */
    test('Property 12: Storage round trip preserves state', () => {
        // Generator for Goal objects
        const goalArbitrary = fc.record({
            description: fc.string({ minLength: 1, maxLength: 100 }),
            completed: fc.boolean(),
            pointValue: fc.integer({ min: 1, max: 100 })
        }).map(data => {
            const goal = new Goal(data.description, data.pointValue);
            goal.completed = data.completed;
            if (data.completed) {
                goal.completedAt = new Date();
            }
            return goal;
        });

        // Generator for UserProgress
        const progressArbitrary = fc.record({
            totalPoints: fc.integer({ min: 0, max: 10000 }),
            weeklyPoints: fc.integer({ min: 0, max: 1000 }),
            currentStreak: fc.integer({ min: 0, max: 365 })
        }).map(data => {
            const progress = new UserProgress();
            progress.totalPoints = data.totalPoints;
            progress.weeklyPoints = data.weeklyPoints;
            progress.currentStreak = data.currentStreak;
            progress.lastCompletionDate = new Date();
            return progress;
        });

        // Generator for Reward objects
        const rewardArbitrary = fc.record({
            id: fc.string({ minLength: 1, maxLength: 20 }),
            name: fc.string({ minLength: 1, maxLength: 50 }),
            description: fc.string({ minLength: 1, maxLength: 100 }),
            pointsRequired: fc.integer({ min: 1, max: 500 }),
            unlocked: fc.boolean()
        }).map(data => {
            const reward = new Reward(data.id, data.name, data.description, data.pointsRequired);
            reward.unlocked = data.unlocked;
            return reward;
        });

        // Generator for complete AppState
        const appStateArbitrary = fc.record({
            goals: fc.array(goalArbitrary, { minLength: 0, maxLength: 20 }),
            progress: progressArbitrary,
            rewards: fc.array(rewardArbitrary, { minLength: 1, maxLength: 10 })
        }).map(data => {
            const state = new AppState();
            state.goals = data.goals;
            state.progress = data.progress;
            state.rewards = data.rewards;
            return state;
        });

        fc.assert(
            fc.property(appStateArbitrary, (originalState) => {
                // Save state
                const saveResult = StorageManager.saveState(originalState);
                expect(saveResult.success).toBe(true);

                // Load state
                const loadResult = StorageManager.loadState();
                expect(loadResult.success).toBe(true);

                const loadedState = loadResult.state;

                // Verify goals are preserved
                expect(loadedState.goals.length).toBe(originalState.goals.length);
                originalState.goals.forEach((originalGoal, index) => {
                    const loadedGoal = loadedState.goals[index];
                    expect(loadedGoal.id).toBe(originalGoal.id);
                    expect(loadedGoal.description).toBe(originalGoal.description);
                    expect(loadedGoal.completed).toBe(originalGoal.completed);
                    expect(loadedGoal.pointValue).toBe(originalGoal.pointValue);
                });

                // Verify progress is preserved
                expect(loadedState.progress.totalPoints).toBe(originalState.progress.totalPoints);
                expect(loadedState.progress.weeklyPoints).toBe(originalState.progress.weeklyPoints);
                expect(loadedState.progress.currentStreak).toBe(originalState.progress.currentStreak);

                // Verify rewards are preserved
                expect(loadedState.rewards.length).toBe(originalState.rewards.length);
                originalState.rewards.forEach((originalReward, index) => {
                    const loadedReward = loadedState.rewards[index];
                    expect(loadedReward.id).toBe(originalReward.id);
                    expect(loadedReward.name).toBe(originalReward.name);
                    expect(loadedReward.description).toBe(originalReward.description);
                    expect(loadedReward.pointsRequired).toBe(originalReward.pointsRequired);
                    expect(loadedReward.unlocked).toBe(originalReward.unlocked);
                });
            }),
            { numRuns: 100 }
        );
    });
    });
}
