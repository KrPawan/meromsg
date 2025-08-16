<?php

// php-api/billing-webhook.php
// Webhook endpoint to receive billing data from Next.js school management system

// Handle command line execution where $_SERVER['REMOTE_ADDR'] is not set
if (!isset($_SERVER['REMOTE_ADDR'])) {
    $_SERVER['REMOTE_ADDR'] = '127.0.0.1';
}

// Set error reporting
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
error_reporting(0);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Source');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed - Only POST requests are accepted']);
    exit;
}

// Get JSON input after confirming it's a POST request
$input = json_decode(file_get_contents('php://input'), true);

// Debug: Log the incoming request
error_log("=== BILLING WEBHOOK REQUEST ===");
error_log("Request method: " . $_SERVER['REQUEST_METHOD']);
error_log("Raw input: " . file_get_contents('php://input'));
error_log("Decoded input: " . json_encode($input));
error_log("Headers: " . json_encode(getallheaders()));

// Verify API key FIRST before doing anything else
$headers = getallheaders();
$apiKey = str_replace('Bearer ', '', $headers['Authorization'] ?? '');

// You can set this in your config or environment
$expectedApiKey = 'a5d3f9c1b4e2e87d1a2b3c4d5e6'; // This should match your PHP_API_KEY environment variable exactly

// Debug: Log the API keys for troubleshooting
error_log("Received API key: '" . $apiKey . "'");
error_log("Expected API key: '" . $expectedApiKey . "'");
error_log("API key match: " . ($apiKey === $expectedApiKey ? 'YES' : 'NO'));

if ($apiKey !== $expectedApiKey) {
    error_log("API key mismatch - Received: '$apiKey', Expected: '$expectedApiKey'");
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized - Invalid API key']);
    exit;
}

error_log("API key validation successful - proceeding with database connection");

// Include tenant database configuration
include_once(dirname(__DIR__) . '/config.php');

// Database configuration
$config['server']="localhost";
$config['username']="root";
$config['password']="";

// Get tenant_id from POST data and look up the corresponding database
$tenant_id =  $input['data']['tenant_id'] ?? '';
$config['database'] = $tenantDatabase[$tenant_id] ?? "nidhi_book_1_de34"; // Use tenant-based database lookup, fallback to default

// Initialize database connection with tenant-specific database name
$mysqli = new mysqli($config['server'], $config['username'], $config['password'], $config['database']);

// Check connection
if ($mysqli->connect_error) {
    error_log("Database connection failed: " . $mysqli->connect_error);
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

// Set charset to utf8
$mysqli->set_charset("utf8");

// API key already validated above

try {
    // JSON input already decoded earlier for database configuration
    if (!$input) {
        throw new Exception('Invalid JSON data received');
    }
    
    $action = $input['action'] ?? '';
    $data = $input['data'] ?? [];
    $timestamp = $input['timestamp'] ?? date('Y-m-d H:i:s');
    
    // Validate required fields for billing data
    if (empty($data['bill_id']) && empty($data['bill_number'])) {
        throw new Exception('Missing required field: bill_id or bill_number');
    }
    
    if (empty($data['tenant_id'])) {
        throw new Exception('Missing required field: tenant_id');
    }
    
    if (empty($data['student_id'])) {
        throw new Exception('Missing required field: student_id');
    }
    
    // Ensure bill_date is set
    if (empty($data['bill_date'])) {
        $data['bill_date'] = date('Y-m-d');
        error_log("bill_date not provided, using current date: " . $data['bill_date']);
    }
    
    // Log the incoming webhook for debugging
    error_log("Billing webhook received - Action: $action, Bill ID: " . ($data['bill_id'] ?? 'N/A') . ", Tenant ID: $tenant_id");
    
    switch ($action) {
        case 'create':
            $result = insertBillingRecord($data);
            break;
            
        case 'update':
            $result = updateBillingRecord($data);
            break;
            
        case 'delete':
            $result = deleteBillingRecord($data['bill_id']);
            break;
            
        default:
            throw new Exception('Invalid action: ' . $action);
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Billing data processed successfully',
        'bill_id' => $data['bill_id'] ?? null,
        'action' => $action,
        'tenant_id' => $tenant_id,
        'database' => $config['database'],
        'timestamp' => $timestamp
    ]);
    
} catch (Exception $e) {
    error_log("Billing webhook error: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'error' => $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}

/**
 * Database helper functions
 */
function querySelectSingle($mysqli, $query) {
    $result = $mysqli->query($query);
    if ($result && $result->num_rows > 0) {
        return $result->fetch_assoc();
    }
    return null;
}

function queryExecute($mysqli, $query) {
    return $mysqli->query($query);
}

function queryExecuteWithId($mysqli, $query) {
    if ($mysqli->query($query)) {
        return $mysqli->insert_id;
    }
    return false;
}

/**
 * Insert billing record
 */
function insertBillingRecord($data) {
    global $mysqli;
    
    try {
        // Check if billing record already exists by bill_number
        $query = "SELECT id FROM tbl_sales_entry WHERE bill_no = '" . $mysqli->real_escape_string($data['bill_number']) . "'";
        $existingBilling = querySelectSingle($mysqli, $query);
        
        if ($existingBilling) {
            throw new Exception('Billing record already exists with bill number: ' . $data['bill_number']);
        }
        $student_id = $data['student_id'];
        // Fetch the ledger data from tbl_general_ledgers where reference_id = $student_id
        if ($student_id) {
            $ledgerQuery = "SELECT * FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($student_id) . "' AND category = 'Customer'";
            $ledgerData = querySelectSingle($mysqli, $ledgerQuery);

            // If ledger data exists, set the customer_id in $data to the ledger id
            if ($ledgerData && isset($ledgerData['id'])) {
                $data['customer_id'] = $ledgerData['id'];
                $data['customer_name'] = $ledgerData['name'];
                $data['customer_vat'] = $ledgerData['pan'];
            }
        }
        $billingDate = $data['bill_date'] ?? date('Y-m-d');
        // Calculate discount percentage if not provided
        $sub_total = floatval($data['sub_total'] ?? 0);
        $discount_amount = floatval($data['discount_amount'] ?? 0);
        $discount_percent = 0;
        if ($sub_total > 0 && $discount_amount > 0) {
            $discount_percent = ($discount_amount / $sub_total) * 100;
        }
        
        // Insert billing record
        $query = "INSERT INTO tbl_sales_entry (
            bill_no, customer_id, customer_name, customer_vat, bill_date,
            amount, discount, discount_percent, sub_total, service_percent,
            service_amount, taxable_amount, vat_percent, vat_amount,
            total_amount, print_count, vat_refund_amount,
            discount_after_vat_percent, dicount_after_vat_amount,
            term_info, narration
        ) VALUES (
            '" . $mysqli->real_escape_string($data['bill_number']) . "',
            '" . $mysqli->real_escape_string($data['customer_id'] ?? null) . "',
            '" . $mysqli->real_escape_string($data['customer_name'] ?? '') . "',
            '" . $mysqli->real_escape_string($data['customer_vat'] ?? '') . "',
            '" . $mysqli->real_escape_string($billingDate) . "',
            " . floatval($data['sub_total'] ?? 0) . ",
            " . floatval($data['discount_amount'] ?? 0) . ",
            " . floatval($discount_percent) . ",
            " . floatval($sub_total) . ",
            " . floatval($data['service_percent'] ?? 0) . ",
            " . floatval($data['service_amount'] ?? 0) . ",
            " . floatval($data['taxable_amount'] ?? 0) . ",
            " . floatval($data['vat_percent'] ?? 0) . ",
            " . floatval($data['vat_amount'] ?? 0) . ",
            " . floatval($data['total_amount'] ?? 0) . ",
            '" . $mysqli->real_escape_string($data['print_count'] ?? null) . "',
            " . floatval($data['vat_refund_amount'] ?? 0) . ",
            " . floatval($data['discount_after_vat_percent'] ?? 0) . ",
            " . floatval($data['discount_after_vat_amount'] ?? 0) . ",
            '" . $mysqli->real_escape_string($data['term_info'] ?? '') . "',
            '" . $mysqli->real_escape_string($data['narration'] ?? '') . "'
        )";
        
        $billingId = queryExecuteWithId($mysqli, $query);
        
        if ($billingId) {
            error_log("Billing record inserted successfully with ID: $billingId");
            
            try {
                // Insert fee components if available
                if (!empty($data['fee_components_details']) && is_array($data['fee_components_details'])) {
                    insertFeeComponents($mysqli, $billingId, $data['fee_components_details']);
                }
            } catch (Exception $e) {
                error_log("Warning: Failed to insert fee components: " . $e->getMessage());
                // Don't fail the entire operation for fee components
            }
            
            try {
                insertSalesVoucher($mysqli, $billingId, $data);
            } catch (Exception $e) {
                error_log("Warning: Failed to insert sales voucher: " . $e->getMessage());
                // Don't fail the entire operation for sales voucher
            }
            
            return $billingId;
        } else {
            throw new Exception('Failed to insert billing record');
        }
        
    } catch (Exception $e) {
        error_log("Error inserting billing record: " . $e->getMessage());
        throw $e;
    }
}
function salesVoucherNo($mysqli){
    $salesVoucherNo = querySelectSingle($mysqli, "SELECT voucher_no FROM tbl_journal_vouchers WHERE type='Sale' ORDER BY id DESC LIMIT 1");
    if ($salesVoucherNo == NULL) return $salesVoucherNo = 1;
    else  return intval($salesVoucherNo["voucher_no"]) + 1;
}
function insertSalesVoucher($mysqli, $billingId, $data) {
    $salesVoucherNo = salesVoucherNo($mysqli);
    $narration = $data['note'] ?? '';
    $studentId = $data['student_id'];
    $studentLedgerData = querySelectSingle($mysqli, "SELECT * FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($studentId) . "' AND category = 'Customer'");

    if($narration == ''){
        $narration = 'Sale of ' . $studentLedgerData['name'] . ' - ' . $data['bill_number'];
    }
    $billDate = $data['bill_date'] ?? date('Y-m-d');
    $query = "INSERT INTO tbl_journal_vouchers (voucher_no, date,narration,basic_amount,discount_amount,type,type_id, total_amount, status,added_on) VALUES (
        " . intval($salesVoucherNo) . ",
        " . $mysqli->real_escape_string($billDate) . ",
        " . $mysqli->real_escape_string($narration) . ",
        " . floatval($data['sub_total']) . ",
        " . floatval($data['discount_amount']) . ",
        " . $mysqli->real_escape_string('Sale') . ",
        " . intval($billingId) . ",
        " . floatval($data['total_amount']) . ",
        " . $mysqli->real_escape_string('Approved') . ",
        " . $mysqli->real_escape_string(date('Y-m-d H:i:s')) . "
    )";
    $salesVoucherId = queryExecuteWithId($mysqli, $query);
    if($salesVoucherId){
        insertSalesVoucherDetails($mysqli, $salesVoucherId, $data);
        return $salesVoucherId;
    }else{
        throw new Exception('Failed to insert sales voucher');
    }
}

function insertSalesVoucherDetails($mysqli, $salesVoucherId, $data) {
    $studentId = $data['student_id'];
    $narration = $data['note'] ?? '';
    $studentLedgerData = querySelectSingle($mysqli, "SELECT * FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($studentId) . "' AND category = 'Customer'");
    if($narration == ''){
        $narration = 'Sale of ' . $studentLedgerData['name'] . ' - ' . $data['bill_number'];
    }
    //insert into tbl_ledger_details for student ledger #Debit
    if($studentLedgerData && isset($studentLedgerData['id'])){
        $studentLedgerId = $studentLedgerData['id'];
        $query = "INSERT INTO tbl_ledger_details (voucher_type_id,voucher_type,account_group_id,account_subgroup_id,account_group,account_sub_group,ledger_id,ledger_name,debit,credit,narration,added_on,bill_date) VALUES (
            " . intval($salesVoucherId) . ",
            " . $mysqli->real_escape_string('Sales') . ",
            " . $studentLedgerData['group_id'] . ",
            " . $studentLedgerData['sub_group_id'] . ",
            " . $mysqli->real_escape_string($studentLedgerData['group_name']) . ",
            " . $mysqli->real_escape_string($studentLedgerData['sub_group_name']) . ",
            " . $mysqli->real_escape_string($studentLedgerId) . ",
            " . $mysqli->real_escape_string($studentLedgerData['name']) . ",
            " . floatval($data['total_amount']) . ",
            " . floatval(0) . ",
            " . $mysqli->real_escape_string($narration) . ",
            " . $mysqli->real_escape_string(date('Y-m-d H:i:s')) . "
        )";
        queryExecute($mysqli, $query);
    }
    //insert into tbl_ledger_details for student ledger #Credit
    $salesLedgerData = querySelectSingle($mysqli, "SELECT * FROM tbl_general_ledgers WHERE id=2 ");
    if($salesLedgerData && isset($salesLedgerData['id'])){
        $studentLedgerId = $salesLedgerData['id'];
        $query = "INSERT INTO tbl_ledger_details (voucher_type_id,voucher_type,account_group_id,account_subgroup_id,account_group,account_sub_group,ledger_id,ledger_name,debit,credit,narration,added_on,bill_date) VALUES (
            " . intval($salesVoucherId) . ",
            " . $mysqli->real_escape_string('Sales') . ",
            " . $salesLedgerData['group_id'] . ",
            " . $salesLedgerData['sub_group_id'] . ",
            " . $mysqli->real_escape_string($salesLedgerData['group_name']) . ",
            " . $mysqli->real_escape_string($salesLedgerData['sub_group_name']) . ",
            " . $mysqli->real_escape_string($studentLedgerId) . ",
            " . $mysqli->real_escape_string($salesLedgerData['name']) . ",
            " . floatval(0) . ",
            " . floatval($data['total_amount']) . ",
            " . $mysqli->real_escape_string($narration) . ",
            " . $mysqli->real_escape_string(date('Y-m-d H:i:s')) . "
        )";
        queryExecute($mysqli, $query);
    }
}

/**
 * Update or create sales voucher for billing record
 */
function updateOrCreateSalesVoucher($mysqli, $billingId, $data) {
    try {
        // Check if sales voucher already exists for this billing record
        $query = "SELECT id FROM tbl_journal_vouchers WHERE type = 'Sale' AND type_id = " . intval($billingId);
        $existingVoucher = querySelectSingle($mysqli, $query);
        
        if ($existingVoucher) {
            // Update existing voucher
            $billDate = $data['bill_date'] ?? date('Y-m-d');
            $narration = $data['note'] ?? '';
            $studentId = $data['student_id'];
            $studentLedgerData = querySelectSingle($mysqli, "SELECT * FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($studentId) . "' AND category = 'Customer'");
            
            if($narration == ''){
                $narration = 'Sale of ' . $studentLedgerData['name'] . ' - ' . $data['bill_number'];
            }
            
            $updateQuery = "UPDATE tbl_journal_vouchers SET 
                date = '" . $mysqli->real_escape_string($billDate) . "',
                narration = '" . $mysqli->real_escape_string($narration) . "',
                basic_amount = " . floatval($data['sub_total']) . ",
                discount_amount = " . floatval($data['discount_amount']) . ",
                total_amount = " . floatval($data['total_amount']) . "
                WHERE id = " . intval($existingVoucher['id']);
            
            queryExecute($mysqli, $updateQuery);
            
            // Update voucher details
            updateSalesVoucherDetails($mysqli, $existingVoucher['id'], $data);
            
        } else {
            // Create new voucher
            insertSalesVoucher($mysqli, $billingId, $data);
        }
        
    } catch (Exception $e) {
        error_log("Error updating/creating sales voucher: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Update sales voucher details
 */
function updateSalesVoucherDetails($mysqli, $salesVoucherId, $data) {
    try {
        // Delete existing voucher details
        $deleteQuery = "DELETE FROM tbl_ledger_details WHERE voucher_type_id = " . intval($salesVoucherId) . " AND voucher_type = 'Sales'";
        queryExecute($mysqli, $deleteQuery);
        
        // Insert new voucher details
        insertSalesVoucherDetails($mysqli, $salesVoucherId, $data);
        
    } catch (Exception $e) {
        error_log("Error updating sales voucher details: " . $e->getMessage());
        throw $e;
    }
}
/**
 * Update billing record
 */
function updateBillingRecord($data) {
    global $mysqli;
    
    try {
        // Check if billing record exists by bill_number (unique identifier)
        $query = "SELECT id FROM tbl_sales_entry WHERE bill_no = '" . $mysqli->real_escape_string($data['bill_number']) . "'";
        $existingBilling = querySelectSingle($mysqli, $query);
        
        if (!$existingBilling) {
            // If billing doesn't exist, create it
            return insertBillingRecord($data);
        }
        
        $billingId = $existingBilling['id'];
        
        // Get student_id from the data
        $student_id = $data['student_id'] ?? null;
        
        // Fetch the ledger data from tbl_general_ledgers where reference_id = $student_id
        if ($student_id) {
            $ledgerQuery = "SELECT * FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($student_id) . "' AND category = 'Customer'";
            $ledgerData = querySelectSingle($mysqli, $ledgerQuery);

            // If ledger data exists, set the customer_id in $data to the ledger id
            if ($ledgerData && isset($ledgerData['id'])) {
                $data['customer_id'] = $ledgerData['id'];
                $data['customer_name'] = $ledgerData['name'];
                $data['customer_vat'] = $ledgerData['pan']; 
            }
        }
        
        // Calculate discount percentage if not provided (same logic as insertBillingRecord)
        $sub_total = floatval($data['sub_total'] ?? 0);
        $discount_amount = floatval($data['discount_amount'] ?? 0);
        $discount_percent = 0;
        if ($sub_total > 0 && $discount_amount > 0) {
            $discount_percent = ($discount_amount / $sub_total) * 100;
        }
        
        // Update billing record with corrected field mappings
        $query = "UPDATE tbl_sales_entry SET 
            bill_no = '" . $mysqli->real_escape_string($data['bill_number']) . "',
            customer_id = '" . $mysqli->real_escape_string($data['customer_id'] ?? null) . "',
            customer_name = '" . $mysqli->real_escape_string($data['customer_name'] ?? '') . "',
            customer_vat = '" . $mysqli->real_escape_string($data['customer_vat'] ?? '') . "',
            bill_date = '" . $mysqli->real_escape_string($data['bill_date'] ?? date('Y-m-d')) . "',
            amount = " . floatval($data['sub_total'] ?? 0) . ",
            discount = " . floatval($data['discount_amount'] ?? 0) . ",
            discount_percent = " . floatval($discount_percent) . ",
            sub_total = " . floatval($sub_total) . ",
            service_percent = " . floatval($data['service_percent'] ?? 0) . ",
            service_amount = " . floatval($data['service_amount'] ?? 0) . ",
            taxable_amount = " . floatval($data['taxable_amount'] ?? 0) . ",
            vat_percent = " . floatval($data['vat_percent'] ?? 0) . ",
            vat_amount = " . floatval($data['vat_amount'] ?? 0) . ",
            total_amount = " . floatval($data['total_amount'] ?? 0) . ",
            print_count = '" . $mysqli->real_escape_string($data['print_count'] ?? null) . "',
            vat_refund_amount = " . floatval($data['vat_refund_amount'] ?? 0) . ",
            discount_after_vat_percent = " . floatval($data['discount_after_vat_percent'] ?? 0) . ",
            dicount_after_vat_amount = " . floatval($data['discount_after_vat_amount'] ?? 0) . ",
            term_info = '" . $mysqli->real_escape_string($data['term_info'] ?? '') . "',
            narration = '" . $mysqli->real_escape_string($data['narration'] ?? '') . "'
        WHERE id = " . $billingId;
        
        $result = queryExecute($mysqli, $query);
        
        if ($result) {
            // Update fee components if available
            if (!empty($data['fee_components_details']) && is_array($data['fee_components_details'])) {
                updateFeeComponents($mysqli, $billingId, $data['fee_components_details']);
            }
            
            // Update sales voucher if it exists, otherwise create new one
            updateOrCreateSalesVoucher($mysqli, $billingId, $data);
            
          
            error_log("Billing record updated successfully with ID: " . $billingId);
            return $billingId;
        } else {
            throw new Exception('Failed to update billing record');
        }
        
    } catch (Exception $e) {
        error_log("Error updating billing record: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Delete billing record
 */
function deleteBillingRecord($billId) {
    global $mysqli;
    
    try {
        // First, find the billing record by bill_id
        $query = "SELECT id FROM tbl_sales_entry WHERE id = '" . $mysqli->real_escape_string($billId) . "'";
        $existingBilling = querySelectSingle($mysqli, $query);
        
        if (!$existingBilling) {
            throw new Exception('Billing record not found');
        }
        
        $billingId = $existingBilling['id'];
        
        // Check if there are related records in fee components
        $checkQuery = "SELECT COUNT(*) as count FROM tbl_billing_fee_components WHERE billing_id = " . $billingId;
        $result = querySelectSingle($mysqli, $checkQuery);
        
        if ($result && $result['count'] > 0) {
            // Delete related fee components first
            $deleteFeeQuery = "DELETE FROM tbl_billing_fee_components WHERE billing_id = " . $billingId;
            queryExecute($mysqli, $deleteFeeQuery);
        }
        
        // Delete the billing record
        $query = "DELETE FROM tbl_sales_entry WHERE id = " . $billingId;
        $result = queryExecute($mysqli, $query);
        
        if ($result) {
            error_log("Billing record deleted successfully with ID: $billId");
            return true;
        } else {
            throw new Exception('Failed to delete billing record');
        }
        
    } catch (Exception $e) {
        error_log("Error deleting billing record: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Insert fee components
 */
function insertFeeComponents($mysqli, $billingId, $feeComponents) {
    try {
      
        // Delete existing fee components for this billing
        $deleteQuery = "DELETE FROM tbl_sales_details WHERE sale_id = " . intval($billingId);
        queryExecute($mysqli, $deleteQuery);
        
        // Insert new fee components
        foreach ($feeComponents as $component) {
            $query = "INSERT INTO tbl_sales_details (sale_id, particulars, basic_amount,quantity,rate) VALUES (
                " . intval($billingId) . ",
                '" . $mysqli->real_escape_string($component['name']) . "',
                " . floatval($component['amount']) . ",
                " . 1 . ",
                " . floatval($component['amount']) . "
            )";
            queryExecute($mysqli, $query);
        }
        
        error_log("Fee components inserted successfully for billing ID: $billingId");
        
    } catch (Exception $e) {
        error_log("Error inserting fee components: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Update fee components
 */
function updateFeeComponents($mysqli, $billingId, $feeComponents) {
    try {
        // Delete existing fee components for this billing
        $deleteQuery = "DELETE FROM tbl_sales_details WHERE sale_id = " . intval($billingId);
        queryExecute($mysqli, $deleteQuery);
        
        // Insert new fee components
        foreach ($feeComponents as $component) {
            $query = "INSERT INTO tbl_sales_details (sale_id, particulars, basic_amount,quantity,rate) VALUES (
                " . intval($billingId) . ",
                '" . $mysqli->real_escape_string($component['name']) . "',
                " . floatval($component['amount']) . ",
                " . 1 . ",
                " . floatval($component['amount']) . "
            )";
            queryExecute($mysqli, $query);
        }
        
        error_log("Fee components updated successfully for billing ID: $billingId");
        
    } catch (Exception $e) {
        error_log("Error updating fee components: " . $e->getMessage());
        throw $e;
    }
}

// Close database connection
$mysqli->close();
?>
