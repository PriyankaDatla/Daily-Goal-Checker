// Data Models for Daily Goal Tracker

/**
 * Goal Model
 * Represents a single daily goal with completion tracking
 */
export class Goal {
    constructor(description, pointValue = 10) {
        this.id = this.generateId();
        this.description = description;
        this.completed = false;
        this.createdAt = new Date();
        this.completedAt = null;
        this.pointValue = pointValue;
    }

    generateId() {
        return `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    toJSON() {
        return {
            id: this.id,
            description: this.description,
            completed: this.completed,
            createdAt: this.createdAt.toISOString(),
            completedAt: this.completedAt ? this.completedAt.toISOString() : null,
            pointValue: this.pointValue
        };
    }

    static fromJSON(json) {
        const goal = new Goal(json.description, json.pointValue);
        goal.id = json.id;
        goal.completed = json.completed;
        goal.createdAt = new Date(json.createdAt);
        goal.completedAt = json.completedAt ? new Date(json.completedAt) : null;
        return goal;
    }
}

/**
 * UserProgress Model
 * Tracks user's points, streaks, and progress metrics
 */
export class UserProgress {
    constructor() {
        this.totalPoints = 0;
        this.weeklyPoints = 0;
        this.currentStreak = 0;
        this.lastCompletionDate = null;
        this.weekStartDate = this.getWeekStart();
    }

    getWeekStart() {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday as week start
        const weekStart = new Date(now.setDate(diff));
        weekStart.setHours(0, 0, 0, 0);
        return weekStart;
    }

    toJSON() {
        return {
            totalPoints: this.totalPoints,
            weeklyPoints: this.weeklyPoints,
            currentStreak: this.currentStreak,
            lastCompletionDate: this.lastCompletionDate ? this.lastCompletionDate.toISOString() : null,
            weekStartDate: this.weekStartDate.toISOString()
        };
    }

    static fromJSON(json) {
        const progress = new UserProgress();
        progress.totalPoints = json.totalPoints;
        progress.weeklyPoints = json.weeklyPoints;
        progress.currentStreak = json.currentStreak;
        progress.lastCompletionDate = json.lastCompletionDate ? new Date(json.lastCompletionDate) : null;
        progress.weekStartDate = new Date(json.weekStartDate);
        return progress;
    }
}

/**
 * Reward Model
 * Represents a weekly reward that can be unlocked with points
 */
export class Reward {
    constructor(id, name, description, pointsRequired) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.pointsRequired = pointsRequired;
        this.unlocked = false;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            pointsRequired: this.pointsRequired,
            unlocked: this.unlocked
        };
    }

    static fromJSON(json) {
        const reward = new Reward(json.id, json.name, json.description, json.pointsRequired);
        reward.unlocked = json.unlocked;
        return reward;
    }
}

/**
 * AppState Model
 * Holds the complete application state
 */
export class AppState {
    constructor() {
        this.goals = [];
        this.progress = new UserProgress();
        this.rewards = this.initializeDefaultRewards();
    }

    initializeDefaultRewards() {
        return [
            new Reward('reward_1', '30 Minutes Relaxation', 'Enjoy 30 minutes of guilt-free relaxation time', 50),
            new Reward('reward_2', '1 Hour Break', 'Take a full hour to do whatever you enjoy', 100),
            new Reward('reward_3', 'Movie Night', 'Watch your favorite movie or show', 150),
            new Reward('reward_4', 'Treat Yourself', 'Get yourself a special treat or snack', 200),
            new Reward('reward_5', 'Day Off Planning', 'Plan a fun day off activity', 300)
        ];
    }

    toJSON() {
        return {
            goals: this.goals.map(goal => goal.toJSON()),
            progress: this.progress.toJSON(),
            rewards: this.rewards.map(reward => reward.toJSON())
        };
    }

    static fromJSON(json) {
        const state = new AppState();
        state.goals = json.goals.map(g => Goal.fromJSON(g));
        state.progress = UserProgress.fromJSON(json.progress);
        state.rewards = json.rewards.map(r => Reward.fromJSON(r));
        return state;
    }
}
