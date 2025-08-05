export default class WebhookService {
    constructor(user = null) {
        this.phpApiUrl = process.env.PHP_API_URL;
        this.phpApiKey = process.env.PHP_API_KEY;
        this.maxRetries = 3;
        this.retryDelay = 1000; // 1 second
        this.user = user; // Store user object to access tenantId
    }

    /**
     * Send student data to PHP web application
     * @param {Object} studentData - Student data to send
     * @param {string} action - 'create', 'update', or 'delete'
     * @returns {Promise<Object>} Response from PHP API
     */
    async sendStudentData(studentData, action) {
        if (!this.phpApiUrl) {
            console.warn('PHP API URL not configured. Skipping webhook.');
            return null;
        }

        if (!this.phpApiKey) {
            console.warn('PHP API Key not configured. Skipping webhook.');
            return null;
        }

        // Validate required fields
        if (action === 'create' || action === 'update') {
            const requiredFields = ['student_id', 'first_name', 'last_name'];
            for (const field of requiredFields) {
                if (!studentData[field]) {
                    console.error(`Missing required field: ${field}`);
                    throw new Error(`Missing required field: ${field}`);
                }
            }
        }

        const payload = {
            action: action,
            timestamp: new Date().toISOString(),
            data: studentData
        };

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.phpApiKey}`,
            'X-Source': 'school-management-system'
        };

        console.log(`Sending ${action} webhook for student: ${studentData.student_id || studentData.student_id}`);
        return await this.sendWithRetry(payload, headers);
    }

    /**
     * Send data with retry mechanism
     * @param {Object} payload - Data to send
     * @param {Object} headers - Request headers
     * @returns {Promise<Object>} Response from API
     */
    async sendWithRetry(payload, headers) {
        let lastError;

        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                const response = await fetch(this.phpApiUrl, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const responseData = await response.json();
                console.log(`✅ Webhook sent successfully to PHP API (attempt ${attempt})`);
                console.log(`Response:`, responseData);
                return responseData;
            } catch (error) {
                lastError = error;
                console.error(`❌ Webhook attempt ${attempt} failed:`, error.message);
                
                if (attempt < this.maxRetries) {
                    console.log(`🔄 Retrying in ${this.retryDelay * attempt}ms...`);
                    await this.delay(this.retryDelay * attempt);
                }
            }
        }

        console.error('❌ All webhook attempts failed:', lastError.message);
        throw new Error(`Failed to send webhook after ${this.maxRetries} attempts: ${lastError.message}`);
    }

    /**
     * Delay function for retry mechanism
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise} Promise that resolves after delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Prepare student data for PHP API
     * @param {Object} student - Student object from database
     * @param {Object} parent - Parent/Guardian data
     * @param {Object} classData - Class information
     * @returns {Object} Formatted student data
     */
    prepareStudentData(student, parent = null, classData = null) {
        // Ensure all fields are properly formatted
        const studentData = {
            student_id: student.id?.toString() || '',
            admission_number: student.admissionNumber || '',
            reg_no: student.regNo || '',
            first_name: student.firstName || '',
            last_name: student.lastName || '',
            date_of_birth: student.dateOfBirth || '',
            emergency_contact: student.emergencyContact || '',
            current_address: student.currentAddress || '',
            permanent_address: student.permanentAddress || '',
            billing_start_date: student.billingStartDate || '',
            due_amount: student.dueAmount || 0,
            image_url: student.imageUrl || '',
            created_on: student.createdOn || new Date().toISOString(),
            updated_on: student.updatedOn || new Date().toISOString(),
            tenant_id: this.user?.tenantId || '', // Add tenant_id from current user
            parent: parent ? {
                parent_id: parent.id?.toString() || '',
                first_name: parent.firstName || '',
                last_name: parent.lastName || '',
                email: parent.email || '',
                phone: parent.phone || '',
                address: parent.address || ''
            } : null,
            class: classData ? {
                class_id: classData.id?.toString() || '',
                class_name: classData.name || '',
                section_id: classData.sectionId?.toString() || '',
                section_name: classData.sectionName || ''
            } : null
        };

        console.log('Prepared student data for webhook:', {
            student_id: studentData.student_id,
            name: `${studentData.first_name} ${studentData.last_name}`,
            tenant_id: studentData.tenant_id,
            has_parent: !!studentData.parent,
            has_class: !!studentData.class
        });

        return studentData;
    }

    /**
     * Send student creation webhook
     * @param {Object} student - Student data
     * @param {Object} parent - Parent data
     * @param {Object} classData - Class data
     */
    async sendStudentCreated(student, parent = null, classData = null) {
        const studentData = this.prepareStudentData(student, parent, classData);
        return await this.sendStudentData(studentData, 'create');
    }

    /**
     * Send student update webhook
     * @param {Object} student - Student data
     * @param {Object} parent - Parent data
     * @param {Object} classData - Class data
     */
    async sendStudentUpdated(student, parent = null, classData = null) {
        const studentData = this.prepareStudentData(student, parent, classData);
        return await this.sendStudentData(studentData, 'update');
    }

    /**
     * Send student deletion webhook
     * @param {number} studentId - Student ID
     */
    async sendStudentDeleted(studentId) {
        return await this.sendStudentData({ student_id: studentId.toString() }, 'delete');
    }
} 