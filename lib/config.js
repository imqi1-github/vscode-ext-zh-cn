'use strict';

class ConfigManager {
    constructor(vscode, prefix = 'extZh') {
        this.vscode = vscode;
        this.prefix = prefix;
    }

    get(key) {
        return this.vscode.workspace.getConfiguration(this.prefix).get(key);
    }

    async set(key, value, global = true) {
        const target = global
            ? this.vscode.ConfigurationTarget.Global
            : this.vscode.ConfigurationTarget.Workspace;
        await this.vscode.workspace.getConfiguration(this.prefix).update(key, value, target);
    }
}

module.exports = ConfigManager;
