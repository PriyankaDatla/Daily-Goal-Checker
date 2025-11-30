// Main application entry point
import { AppState } from './models.js';
import { StorageManager } from './storage.js';
import { GoalManager } from './goal-manager.js';
import { PointsManager } from './points-manager.js';
import { StreakManager } from './streak-manager.js';
import { RewardManager } from './reward-manager.js';
import { UIController } from './ui-controller.js';

class DailyGoalTrackerApp {
    constructor() {
        this.appState = null;
        this.goalManager = null;
        this.pointsManager = null;
        this.streakManager = null;
        this.rewardManager = null;
        this.uiController = null;
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('Initializing Daily Goal Tracker...');

        // Load state from storage
        const loadResult = StorageManager.loadState();
        
        if (loadResult.success) {
            this.appState = loadResult.state;
            console.log('State loaded successfully');
        } else {
            console.error('Failed to load state:', loadResult.error);
            this.appState = new AppState();
        }

        // Initialize managers
        this.goalManager = new GoalManager(this.appState);
        this.pointsManager = new PointsManager(this.appState);
        this.streakManager = new StreakManager(this.appState);
        this.rewardManager = new RewardManager(this.appState);
        this.uiController = new UIController(
            this.goalManager,
            this.pointsManager,
            this.streakManager,
            this.rewardManager
        );

        // Check for day/week transitions
        this.checkTransitions();

        // Set up event listeners
        this.setupEventListeners();

        // Initial render
        this.uiController.renderAll();

        console.log('Daily Goal Tracker initialized successfully');
    }

    /**
     * Check for day and week transitions
     */
    checkTransitions() {
        // Check for new week
        const weekCheck = this.pointsManager.checkAndResetWeek();
        if (weekCheck.newWeek) {
            console.log('New week detected - resetting weekly points and rewards');
            this.rewardManager.resetRewards();
            this.saveState();
        }

        // Check if streak should be reset
        this.streakManager.checkAndResetStreak();
    }

    /**
     * Set up event listeners for user interactions
     */
    setupEventListeners() {
        // Goal form submission
        const goalForm = document.getElementById('goal-form');
        goalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleGoalCreation();
        });

        // Goal list interactions (using event delegation)
        const goalsList = document.getElementById('goals-list');
        goalsList.addEventListener('click', (e) => {
            const goalId = e.target.dataset.goalId;
            
            if (e.target.classList.contains('goal-checkbox')) {
                this.handleGoalToggle(goalId);
            } else if (e.target.classList.contains('goal-delete')) {
                this.handleGoalDeletion(goalId);
            }
        });
    }

    /**
     * Handle goal creation
     */
    handleGoalCreation() {
        const input = document.getElementById('goal-input');
        const description = input.value;

        const result = this.goalManager.createGoal(description);

        if (result.success) {
            input.value = '';
            input.focus();
            this.uiController.renderAll();
            this.saveState();
            this.uiController.showNotification('Goal added!', 'success');
        } else {
            this.uiController.showNotification(result.error, 'error');
        }
    }

    /**
     * Handle goal completion toggle
     */
    handleGoalToggle(goalId) {
        const result = this.goalManager.toggleGoalCompletion(goalId);

        if (result.success) {
            const goal = result.goal;
            
            if (result.isCompleted) {
                // Award points
                this.pointsManager.awardPoints(goal.pointValue);
                
                // Update streak
                this.streakManager.updateStreak(true);
                
                // Check for reward unlocks
                const newRewards = this.rewardManager.checkRewardUnlocks();
                if (newRewards.length > 0) {
                    newRewards.forEach(reward => {
                        this.uiController.showNotification(
                            `🎉 Reward Unlocked: ${reward.name}!`,
                            'success'
                        );
                    });
                }
                
                this.uiController.showNotification(
                    `+${goal.pointValue} points!`,
                    'success'
                );
            } else {
                // Deduct points
                this.pointsManager.deductPoints(goal.pointValue);
            }

            this.uiController.renderAll();
            this.saveState();
        }
    }

    /**
     * Handle goal deletion
     */
    handleGoalDeletion(goalId) {
        const result = this.goalManager.deleteGoal(goalId);

        if (result.success) {
            this.uiController.renderAll();
            this.saveState();
            this.uiController.showNotification('Goal deleted', 'info');
        }
    }

    /**
     * Save current state to storage
     */
    saveState() {
        const result = StorageManager.saveState(this.appState);
        
        if (!result.success) {
            console.error('Failed to save state:', result.error);
            this.uiController.showNotification(
                'Failed to save data: ' + result.error,
                'error'
            );
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new DailyGoalTrackerApp();
        app.init();
    });
} else {
    const app = new DailyGoalTrackerApp();
    app.init();
}
