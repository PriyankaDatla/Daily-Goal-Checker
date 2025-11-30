// RewardManager - Handles reward unlocking and tracking
export class RewardManager {
    constructor(appState) {
        this.appState = appState;
    }

    /**
     * Check and unlock rewards based on weekly points
     * @returns {Array} Array of newly unlocked rewards
     */
    checkRewardUnlocks() {
        const weeklyPoints = this.appState.progress.weeklyPoints;
        const newlyUnlocked = [];

        this.appState.rewards.forEach(reward => {
            if (!reward.unlocked && weeklyPoints >= reward.pointsRequired) {
                reward.unlocked = true;
                newlyUnlocked.push(reward);
            }
        });

        return newlyUnlocked;
    }

    /**
     * Get all rewards
     * @returns {Array} All rewards
     */
    getAvailableRewards() {
        return this.appState.rewards;
    }

    /**
     * Get only unlocked rewards
     * @returns {Array} Unlocked rewards
     */
    getUnlockedRewards() {
        return this.appState.rewards.filter(r => r.unlocked);
    }

    /**
     * Get only locked rewards
     * @returns {Array} Locked rewards
     */
    getLockedRewards() {
        return this.appState.rewards.filter(r => !r.unlocked);
    }

    /**
     * Reset all reward unlock statuses (called at start of new week)
     */
    resetRewards() {
        this.appState.rewards.forEach(reward => {
            reward.unlocked = false;
        });
        return { success: true };
    }
}
