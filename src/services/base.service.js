export default class BaseService {
    async getAsync(url, body) {
        return await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
    }

    async postAsync(url, body) {
        return await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
    }

    async putAsync(url, body) {
        return await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
    }

    async deleteAsync(url, body) {
        return await fetch(url, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });
    }
}