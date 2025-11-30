// PointsManager - Handles points tracking and calculations
export class PointsManager {
    constructor(appState) {
        this.appState = appState;
    }

    /**
     * Award points to the user
     * @param {number} amount - Points to award
     */
    awardPoints(amount) {
        if (typeof amount !== 'number' || amount < 0) {
            return { success: false, error: 'Invalid point amount' };
        }

        this.appState.progress.totalPoints += amount;
        this.appState.progress.weeklyPoints += amount;

        return { success: true, error: null };
    }

    /**
     * Deduct points from the user
     * @param {number} amount - Points to deduct
     */
    deductPoints(amount) {
        if (typeof amount !== 'number' || amount < 0) {
            return { success: false, error: 'Invalid point amount' };
        }

        this.appState.progress.totalPoints = Math.max(0, this.appState.progress.totalPoints - amount);
        this.appState.progress.weeklyPoints = Math.max(0, this.appState.progress.weeklyPoints - amount);

        return { success: true, error: null };
    }

    /**
     * Get total points
     * @returns {number} Total points
     */
    getTotalPoints() {
        return this.appState.progress.totalPoints;
    }

    /**
     * Get weekly points
     * @returns {number} Weekly points
     */
    getWeeklyPoints() {
        return this.appState.progress.weeklyPoints;
    }

    /**
     * Reset weekly points (called at start of new week)
     */
    resetWeeklyPoints() {
        this.appState.progress.weeklyPoints = 0;
        this.appState.progress.weekStartDate = this.getWeekStart();
        return { success: true, error: null };
    }

    /**
     * Get the start of the current week (Monday)
     * @returns {Date} Week start date
     */
    getWeekStart() {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(now.setDate(diff));
        weekStart.setHours(0, 0, 0, 0);
        return weekStart;
    }

    /**
     * Check if a new week has started and reset if needed
     */
    checkAndResetWeek() {
        const currentWeekStart = this.getWeekStart();
        const storedWeekStart = new Date(this.appState.progress.weekStartDate);
        storedWeekStart.setHours(0, 0, 0, 0);

        if (currentWeekStart.getTime() > storedWeekStart.getTime()) {
            this.resetWeeklyPoints();
            return { newWeek: true };
        }

        return { newWeek: false };
    }
}
