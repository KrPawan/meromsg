export default class BaseService {
    async getAsync(url) {
        const data = await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include' // Include cookies for authentication
        });

        return await this.convertResponse(data);
    }

    async postAsync(url, body) {
        const data = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            credentials: 'include' // Include cookies for authentication
        });

        return await this.convertResponse(data);
    }

    async putAsync(url, body) {
        const data = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            credentials: 'include' // Include cookies for authentication
        });

        return await this.convertResponse(data);
    }

    async deleteAsync(url) {
        const data = await fetch(url, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include' // Include cookies for authentication
        });

        return await this.convertResponse(data);
    }

    async sendFileAsync(url, formData) {
        const data = await fetch(url, {
            method: 'POST',
            body: formData,
            credentials: 'include' // Include cookies for authentication
        });

        return await this.convertResponse(data);
    }

    async convertResponse(data) {
        try {
            const result = await data.json();
            if (data.ok) {
                return result;
            } else {
                throw new Error(result.error || result.message || `HTTP ${data.status}: ${data.statusText}`);
            }
        } catch (error) {
            if (error.name === 'SyntaxError') {
                // Response is not valid JSON
                throw new Error(`HTTP ${data.status}: ${data.statusText}`);
            } else {
                throw error;
            }
        }
    }
}