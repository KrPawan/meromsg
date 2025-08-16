export default class WebhookService {
    constructor(user = null) {
        this.phpApiUrl = process.env.PHP_API_URL;
        this.phpBillingApiUrl = process.env.PHP_BILLING_API_URL;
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
     * @param {string} url - API URL to send to (defaults to student API URL)
     * @returns {Promise<Object>} Response from API
     */
    async sendWithRetry(payload, headers, url = this.phpApiUrl) {
        let lastError;

        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                console.log(`🔄 Webhook attempt ${attempt}/${this.maxRetries}`);
                console.log(`📤 Sending to URL: ${url}`);
                console.log(`📋 Headers:`, JSON.stringify(headers, null, 2));
                console.log(`📦 Payload:`, JSON.stringify(payload, null, 2));

                const response = await fetch(url, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                console.log(`📥 Response status: ${response.status} ${response.statusText}`);
                console.log(`📥 Response headers:`, Object.fromEntries(response.headers.entries()));

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error(`❌ HTTP Error Response Body:`, errorText);
                    throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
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

    /**
     * Send billing data to PHP web application
     * @param {Object} billingData - Billing data to send
     * @param {string} action - 'create', 'update', or 'delete'
     * @returns {Promise<Object>} Response from PHP API
     */
    async sendBillingData(billingData, action) {
        if (!this.phpBillingApiUrl) {
            console.warn('PHP Billing API URL not configured. Skipping billing webhook.');
            return null;
        }

        if (!this.phpApiKey) {
            console.warn('PHP API Key not configured. Skipping billing webhook.');
            return null;
        }

        // Validate required fields
        if (action === 'create' || action === 'update') {
            const requiredFields = ['bill_id', 'bill_number', 'student_id', 'total_amount'];
            for (const field of requiredFields) {
                if (!billingData[field]) {
                    console.error(`Missing required field: ${field}`);
                    throw new Error(`Missing required field: ${field}`);
                }
            }
        }

        const payload = {
            action: action,
            timestamp: new Date().toISOString(),
            data: billingData
        };

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.phpApiKey}`,
            'X-Source': 'school-management-system'
        };

        console.log(`Sending ${action} webhook for billing: ${billingData.bill_id || billingData.bill_number}`);
        console.log('Webhook payload:', JSON.stringify(payload, null, 2));
        console.log('Webhook URL:', this.phpBillingApiUrl);
        return await this.sendWithRetry(payload, headers, this.phpBillingApiUrl);
    }

    /**
     * Prepare billing data for PHP API
     * @param {Object} billing - Billing object from database
     * @param {Object} student - Student data
     * @param {Object} feeComponents - Fee components data
     * @returns {Object} Formatted billing data
     */
    prepareBillingData(billing, student = null, feeComponents = null) {
        // Ensure all fields are properly formatted
        const billingData = {
            bill_id: billing.id?.toString() || '',
            bill_number: billing.billNumber || '',
            tenant_id: billing.tenantId || this.user?.tenantId || '',
            fiscal_year_id: billing.fiscalYearId?.toString() || '1',
            student_id: billing.studentId?.toString() || '',
            fee_components: Array.isArray(billing.feeComponents) ? JSON.stringify(billing.feeComponents) : (billing.feeComponents || '[]'),
            sub_total: billing.subTotal || billing.totalAmount || 0,
            discount_amount: billing.discountAmount || 0,
            previous_bill_dues: billing.previousBillDues || 0,
            total_amount: billing.totalAmount || 0,
            bill_date: billing.billDate || billing.createdOn || new Date().toISOString().split('T')[0], // Add bill_date field
            note: billing.note || '',
            amount_received: billing.amountReceived || 0,
            status: billing.status || 'unpaid',
            created_by: billing.createdBy?.toString() || '',
            created_on: billing.createdOn || new Date().toISOString(),
            updated_by: billing.updatedBy?.toString() || '',
            updated_on: billing.updatedOn || new Date().toISOString(),
            student: student ? {
                student_id: student.id?.toString() || '',
                first_name: student.firstName || '',
                last_name: student.lastName || '',
                admission_number: student.admissionNumber || '',
                reg_no: student.regNo || '',
                class_name: student.className || '',
                section_name: student.sectionName || ''
            } : null,
            fee_components_details: Array.isArray(feeComponents) ? feeComponents : []
        };

        // Ensure fee_components_details is always an array
        if (!Array.isArray(billingData.fee_components_details)) {
            billingData.fee_components_details = [];
        }

        console.log('Prepared billing data for webhook:', {
            bill_id: billingData.bill_id,
            bill_number: billingData.bill_number,
            student_id: billingData.student_id,
            total_amount: billingData.total_amount,
            tenant_id: billingData.tenant_id
        });

        return billingData;
    }

    /**
     * Send billing creation webhook
     * @param {Object} billing - Billing data
     * @param {Object} student - Student data
     * @param {Object} feeComponents - Fee components data
     */
    async sendBillingCreated(billing, student = null, feeComponents = null) {
        const billingData = this.prepareBillingData(billing, student, feeComponents);
        return await this.sendBillingData(billingData, 'create');
    }

    /**
     * Send billing update webhook
     * @param {Object} billing - Billing data
     * @param {Object} student - Student data
     * @param {Object} feeComponents - Fee components data
     */
    async sendBillingUpdated(billing, student = null, feeComponents = null) {
        const billingData = this.prepareBillingData(billing, student, feeComponents);
        return await this.sendBillingData(billingData, 'update');
    }

    /**
     * Send billing deletion webhook
     * @param {number} billingId - Billing ID
     */
    async sendBillingDeleted(billingId) {
        return await this.sendBillingData({ bill_id: billingId.toString() }, 'delete');
    }
} 