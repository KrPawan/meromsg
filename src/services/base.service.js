export default class BaseService {
    async getAsync(url) {
        const data = await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        return await data.json();
    }

    async postAsync(url, body) {
        const data = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        return await data.json();
    }

    async putAsync(url, body) {
        const data = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        return await data.json();
    }

    async deleteAsync(url) {
        const data = await fetch(url, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        return await data.json();
    }

    async sendFileAsync(url, formData) {
        const data = await fetch(url, {
            method: 'POST',
            body: formData
        });

        return await data.json();
    }
}