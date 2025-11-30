// Storage Manager for localStorage operations
import { AppState } from './models.js';

const STORAGE_KEY = 'dailyGoalTracker';

/**
 * StorageManager
 * Handles persistence of application state to/from localStorage
 */
export class StorageManager {
    /**
     * Save application state to localStorage
     * @param {AppState} state - The application state to save
     * @returns {Object} Result object with success status and optional error
     */
    static saveState(state) {
        try {
            if (!state || !(state instanceof AppState)) {
                throw new Error('Invalid state object');
            }

            const serialized = JSON.stringify(state.toJSON());
            localStorage.setItem(STORAGE_KEY, serialized);
            
            return { success: true, error: null };
        } catch (error) {
            // Handle QuotaExceededError and other storage errors
            if (error.name === 'QuotaExceededError') {
                return { 
                    success: false, 
                    error: 'Storage quota exceeded. Please clear some data.' 
                };
            }
            
            return { 
                success: false, 
                error: `Failed to save state: ${error.message}` 
            };
        }
    }

    /**
     * Load application state from localStorage
     * @returns {Object} Result object with state or error
     */
    static loadState() {
        try {
            const serialized = localStorage.getItem(STORAGE_KEY);
            
            if (!serialized) {
                // No saved state, return new state
                return { success: true, state: new AppState(), error: null };
            }

            const json = JSON.parse(serialized);
            
            // Validate data structure
            if (!this.validateStateStructure(json)) {
                throw new Error('Invalid state structure in storage');
            }

            const state = AppState.fromJSON(json);
            
            return { success: true, state, error: null };
        } catch (error) {
            // Handle JSON parse errors and other loading errors
            return { 
                success: false, 
                state: new AppState(), // Return fresh state as fallback
                error: `Failed to load state: ${error.message}` 
            };
        }
    }

    /**
     * Validate the structure of loaded state data
     * @param {Object} json - The parsed JSON data
     * @returns {boolean} True if structure is valid
     */
    static validateStateStructure(json) {
        if (!json || typeof json !== 'object') {
            return false;
        }

        // Check for required top-level properties
        if (!Array.isArray(json.goals) || !json.progress || !Array.isArray(json.rewards)) {
            return false;
        }

        // Validate progress structure
        const progress = json.progress;
        if (typeof progress.totalPoints !== 'number' || 
            typeof progress.weeklyPoints !== 'number' ||
            typeof progress.currentStreak !== 'number') {
            return false;
        }

        return true;
    }

    /**
     * Clear all stored data
     * @returns {Object} Result object with success status
     */
    static clearState() {
        try {
            localStorage.removeItem(STORAGE_KEY);
            return { success: true, error: null };
        } catch (error) {
            return { 
                success: false, 
                error: `Failed to clear state: ${error.message}` 
            };
        }
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} True if localStorage is available
     */
    static isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }
}
