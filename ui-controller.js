// UIController - Handles UI rendering and updates
export class UIController {
    constructor(goalManager, pointsManager, streakManager, rewardManager) {
        this.goalManager = goalManager;
        this.pointsManager = pointsManager;
        this.streakManager = streakManager;
        this.rewardManager = rewardManager;
    }

    /**
     * Render all goals in the goals list
     */
    renderGoals() {
        const goalsList = document.getElementById('goals-list');
        const goals = this.goalManager.getAllGoals();

        if (goals.length === 0) {
            goalsList.innerHTML = '<li style="text-align: center; color: #6b7280; padding: 2rem;">No goals yet. Add your first goal above!</li>';
            return;
        }

        goalsList.innerHTML = goals.map(goal => `
            <li class="goal-item ${goal.completed ? 'completed' : ''}" data-goal-id="${goal.id}">
                <input 
                    type="checkbox" 
                    class="goal-checkbox" 
                    ${goal.completed ? 'checked' : ''}
                    data-goal-id="${goal.id}"
                    aria-label="Mark goal as ${goal.completed ? 'incomplete' : 'complete'}"
                >
                <span class="goal-text">${this.escapeHtml(goal.description)}</span>
                <button 
                    class="goal-delete" 
                    data-goal-id="${goal.id}"
                    aria-label="Delete goal"
                >
                    Delete
                </button>
            </li>
        `).join('');
    }

    /**
     * Render progress bar
     */
    renderProgressBar() {
        const percentage = this.goalManager.getCompletionPercentage();
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');

        progressFill.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}%`;
    }

    /**
     * Render points display
     */
    renderPoints() {
        const totalPoints = this.pointsManager.getTotalPoints();
        const weeklyPoints = this.pointsManager.getWeeklyPoints();

        document.getElementById('total-points').textContent = totalPoints;
        document.getElementById('weekly-points').textContent = weeklyPoints;
    }

    /**
     * Render streak display
     */
    renderStreak() {
        const streak = this.streakManager.getCurrentStreak();
        document.getElementById('current-streak').textContent = streak;
    }

    /**
     * Render rewards grid
     */
    renderRewards() {
        const rewardsGrid = document.getElementById('rewards-grid');
        const rewards = this.rewardManager.getAvailableRewards();

        rewardsGrid.innerHTML = rewards.map(reward => `
            <div class="reward-card ${reward.unlocked ? 'unlocked' : 'locked'}">
                <div class="reward-icon">${reward.unlocked ? '🎉' : '🔒'}</div>
                <div class="reward-name">${this.escapeHtml(reward.name)}</div>
                <div class="reward-description">${this.escapeHtml(reward.description)}</div>
                <div class="reward-points">${reward.pointsRequired} points</div>
                <span class="reward-status ${reward.unlocked ? 'unlocked' : 'locked'}">
                    ${reward.unlocked ? 'Unlocked!' : 'Locked'}
                </span>
            </div>
        `).join('');
    }

    /**
     * Render all UI components
     */
    renderAll() {
        this.renderGoals();
        this.renderProgressBar();
        this.renderPoints();
        this.renderStreak();
        this.renderRewards();
    }

    /**
     * Show notification message
     * @param {string} message - Message to display
     * @param {string} type - Type of notification (success, error, info)
     */
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
            color: white;
            border-radius: 0.5rem;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
