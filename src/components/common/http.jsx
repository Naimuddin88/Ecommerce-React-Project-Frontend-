export const apiUrl = 'http://127.0.0.1:8000/api'

export const adminToken = () => {
    try {
        const raw = localStorage.getItem('adminInfo');
        console.log('Raw admin info:', raw);
        if (!raw) return '';
        const data = JSON.parse(raw);
        return data && data.token ? data.token : '';
    } catch (e) {
        return '';
    }
}