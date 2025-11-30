// GoalManager - Handles CRUD operations for goals
import { Goal } from './models.js';

/**
 * GoalManager
 * Manages goal creation, deletion, completion, and queries
 */
export class GoalManager {
    constructor(appState) {
        this.appState = appState;
    }

    /**
     * Create a new goal with validation
     * @param {string} description - The goal description
     * @param {number} pointValue - Points awarded for completion (default: 10)
     * @returns {Object} Result with success status and goal or error
     */
    createGoal(description, pointValue = 10) {
        // Validate description is not empty or whitespace-only
        if (!description || typeof description !== 'string') {
            return {
                success: false,
                error: 'Description is required',
                goal: null
            };
        }

        const trimmed = description.trim();
        if (trimmed.length === 0) {
            return {
                success: false,
                error: 'Description cannot be empty or whitespace only',
                goal: null
            };
        }

        // Create and add goal
        const goal = new Goal(trimmed, pointValue);
        this.appState.goals.push(goal);

        return {
            success: true,
            error: null,
            goal
        };
    }

    /**
     * Delete a goal by ID
     * @param {string} goalId - The ID of the goal to delete
     * @returns {Object} Result with success status and optional error
     */
    deleteGoal(goalId) {
        const index = this.appState.goals.findIndex(g => g.id === goalId);
        
        if (index === -1) {
            return {
                success: false,
                error: 'Goal not found'
            };
        }

        this.appState.goals.splice(index, 1);

        return {
            success: true,
            error: null
        };
    }

    /**
     * Toggle goal completion status
     * @param {string} goalId - The ID of the goal to toggle
     * @returns {Object} Result with success status, previous and new completion state
     */
    toggleGoalCompletion(goalId) {
        const goal = this.appState.goals.find(g => g.id === goalId);
        
        if (!goal) {
            return {
                success: false,
                error: 'Goal not found',
                wasCompleted: null,
                isCompleted: null
            };
        }

        const wasCompleted = goal.completed;
        goal.completed = !goal.completed;
        
        if (goal.completed) {
            goal.completedAt = new Date();
        } else {
            goal.completedAt = null;
        }

        return {
            success: true,
            error: null,
            wasCompleted,
            isCompleted: goal.completed,
            goal
        };
    }

    /**
     * Get all goals for today
     * @returns {Goal[]} Array of today's goals
     */
    getTodaysGoals() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return this.appState.goals.filter(goal => {
            const goalDate = new Date(goal.createdAt);
            goalDate.setHours(0, 0, 0, 0);
            return goalDate.getTime() === today.getTime();
        });
    }

    /**
     * Get all goals (for current implementation, all goals are today's goals)
     * @returns {Goal[]} Array of all goals
     */
    getAllGoals() {
        return this.appState.goals;
    }

    /**
     * Calculate completion percentage
     * @returns {number} Percentage of completed goals (0-100)
     */
    getCompletionPercentage() {
        const goals = this.getAllGoals();
        
        if (goals.length === 0) {
            return 0;
        }

        const completedCount = goals.filter(g => g.completed).length;
        return Math.round((completedCount / goals.length) * 100);
    }

    /**
     * Get count of completed goals
     * @returns {number} Number of completed goals
     */
    getCompletedCount() {
        return this.appState.goals.filter(g => g.completed).length;
    }

    /**
     * Get count of total goals
     * @returns {number} Total number of goals
     */
    getTotalCount() {
        return this.appState.goals.length;
    }
}
