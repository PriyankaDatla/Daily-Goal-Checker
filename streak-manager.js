// StreakManager - Handles streak tracking logic
export class StreakManager {
    constructor(appState) {
        this.appState = appState;
    }

    /**
     * Update streak based on goal completion
     * @param {boolean} hasCompletedGoal - Whether at least one goal was completed today
     */
    updateStreak(hasCompletedGoal) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const lastCompletion = this.appState.progress.lastCompletionDate 
            ? new Date(this.appState.progress.lastCompletionDate)
            : null;

        if (lastCompletion) {
            lastCompletion.setHours(0, 0, 0, 0);
        }

        if (hasCompletedGoal) {
            // Check if this is a new day
            if (!lastCompletion || lastCompletion.getTime() < today.getTime()) {
                // Check if it's consecutive (yesterday)
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);

                if (!lastCompletion || lastCompletion.getTime() === yesterday.getTime()) {
                    // Consecutive day - increment streak
                    this.appState.progress.currentStreak += 1;
                } else if (lastCompletion.getTime() < yesterday.getTime()) {
                    // Gap in days - reset to 1
                    this.appState.progress.currentStreak = 1;
                }
                // If same day, don't change streak

                this.appState.progress.lastCompletionDate = today;
            }
        }

        return {
            success: true,
            streak: this.appState.progress.currentStreak
        };
    }

    /**
     * Get current streak
     * @returns {number} Current streak count
     */
    getCurrentStreak() {
        return this.appState.progress.currentStreak;
    }

    /**
     * Check if streak should be reset due to missed day
     */
    checkAndResetStreak() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const lastCompletion = this.appState.progress.lastCompletionDate
            ? new Date(this.appState.progress.lastCompletionDate)
            : null;

        if (!lastCompletion) {
            return { reset: false };
        }

        lastCompletion.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // If last completion was before yesterday, reset streak
        if (lastCompletion.getTime() < yesterday.getTime()) {
            this.appState.progress.currentStreak = 0;
            return { reset: true };
        }

        return { reset: false };
    }

    /**
     * Reset streak to zero
     */
    resetStreak() {
        this.appState.progress.currentStreak = 0;
        return { success: true };
    }
}
