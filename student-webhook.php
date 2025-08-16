<?php

// php-api/student-webhook.php
// Webhook endpoint to receive student data from Next.js school management system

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
    die("Connection failed: " . $mysqli->connect_error);
}

// Set charset to utf8
$mysqli->set_charset("utf8");

// Verify API key
$headers = getallheaders();
$apiKey = str_replace('Bearer ', '', $headers['Authorization'] ?? '');

// You can set this in your config or environment
$expectedApiKey = 'your_test_api_key'; // Change this to your actual API key

if ($apiKey !== $expectedApiKey) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized - Invalid API key']);
    exit;
}

try {
    // JSON input already decoded earlier for database configuration
    if (!$input) {
        throw new Exception('Invalid JSON data received');
    }
    
    $action = $input['action'] ?? '';
    $data = $input['data'] ?? [];
    $timestamp = $input['timestamp'] ?? date('Y-m-d H:i:s');
    
    // Log the incoming webhook for debugging
    error_log("Webhook received - Action: $action, Student ID: " . ($data['student_id'] ?? 'N/A') . ", Tenant ID: $tenant_id");
    
    switch ($action) {
        case 'create':
            $result = insertStudentAsCustomer($data);
            break;
            
        case 'update':
            $result = updateStudentAsCustomer($data);
            break;
            
        case 'delete':
            $result = deleteStudentAsCustomer($data['student_id']);
            break;
            
        default:
            throw new Exception('Invalid action: ' . $action);
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Student data processed successfully',
        'student_id' => $data['student_id'] ?? null,
        'action' => $action,
        'tenant_id' => $tenant_id,
        'database' => $config['database'],
        'timestamp' => $timestamp
    ]);
    
} catch (Exception $e) {
    error_log("Webhook error: " . $e->getMessage());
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
 * Insert student as customer in tbl_general_ledgers
 */
function insertStudentAsCustomer($data) {
    global $mysqli;
    
    try {
        // Prepare customer data
        $customerData = prepareCustomerData($data);
        
        // Check if student already exists by student_id (primary check)
        $query = "SELECT id FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($data['student_id']) . "' AND category = 'Customer'";
        $existingCustomer = querySelectSingle($mysqli, $query);
        
        if ($existingCustomer) {
            throw new Exception('Student already exists as customer');
        }
        
        // Additional check: Check if same name exists in same class (if class is provided)
        if (isset($data['class'])) {
            $nameCheck = $mysqli->real_escape_string($customerData['name']);
            $query = "SELECT id FROM tbl_general_ledgers WHERE name = '$nameCheck' AND category = 'Customer'";
            $existingNameCustomer = querySelectSingle($mysqli, $query);
            
            if ($existingNameCustomer) {
                throw new Exception('Student with same name and class already exists as customer');
            }
        }
        
        // Insert into tbl_general_ledgers
        $query = "INSERT INTO tbl_general_ledgers (
            group_id,
            group_name,
            name, 
            category, 
            entry_type,
            email,
            phone,
            address,
            reference_id
        ) VALUES (11,'SUNDRY DEBTORS', '" . $mysqli->real_escape_string($customerData['name']) . "', 'Customer', 'AUTO', '" . $mysqli->real_escape_string($customerData['email']) . "', '" . $mysqli->real_escape_string($customerData['phone']) . "', '" . $mysqli->real_escape_string($customerData['address']) . "', '" . $mysqli->real_escape_string($data['student_id']) . "')";
        
        $customerId = queryExecuteWithId($mysqli, $query);
        
        if ($customerId) {
            error_log("Student inserted as customer with ID: $customerId");
            return $customerId;
        } else {
            throw new Exception('Failed to insert customer');
        }
        
    } catch (Exception $e) {
        error_log("Error inserting student as customer: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Update student as customer in tbl_general_ledgers
 */
function updateStudentAsCustomer($data) {
    global $mysqli;
    
    try {
        // Prepare customer data
        $customerData = prepareCustomerData($data);
        
        // Check if student exists by student_id (reference_id field)
        $query = "SELECT id FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($data['student_id']) . "' AND category = 'Customer'";
        $existingCustomer = querySelectSingle($mysqli, $query);
        
        if (!$existingCustomer) {
            // If student doesn't exist, create it
            return insertStudentAsCustomer($data);
        }
        
        $additionalData = json_encode([
            'admission_number' => $data['admission_number'] ?? '',
            'reg_no' => $data['reg_no'] ?? '',
            'date_of_birth' => $data['date_of_birth'] ?? '',
            'emergency_contact' => $data['emergency_contact'] ?? '',
            'billing_start_date' => $data['billing_start_date'] ?? '',
            'due_amount' => $data['due_amount'] ?? 0,
            'image_url' => $data['image_url'] ?? '',
            'parent' => $data['parent'] ?? null,
            'class' => $data['class'] ?? null,
            'source' => 'school_management_system'
        ]);
        
        // Update tbl_general_ledgers using the found ID
        $query = "UPDATE tbl_general_ledgers SET 
            name = '" . $mysqli->real_escape_string($customerData['name']) . "',
            email = '" . $mysqli->real_escape_string($customerData['email']) . "',
            phone = '" . $mysqli->real_escape_string($customerData['phone']) . "',
            address = '" . $mysqli->real_escape_string($customerData['address']) . "'
        WHERE id = " . $existingCustomer['id'];
        
        $result = queryExecute($mysqli, $query);
        
        if ($result) {
            error_log("Student updated as customer with ID: " . $data['student_id']);
            return $data['student_id'];
        } else {
            throw new Exception('Failed to update customer');
        }
        
    } catch (Exception $e) {
        error_log("Error updating student as customer: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Delete student as customer from tbl_general_ledgers
 */
function deleteStudentAsCustomer($studentId) {
    global $mysqli;
    
    try {
        // First, find the customer record by student_id (reference_id field)
        $query = "SELECT id FROM tbl_general_ledgers WHERE reference_id = '" . $mysqli->real_escape_string($studentId) . "' AND category = 'Customer'";
        $existingCustomer = querySelectSingle($mysqli, $query);
        
        if (!$existingCustomer) {
            throw new Exception('Student customer record not found');
        }
        
        $customerId = $existingCustomer['id'];
        
        // Check if there are related records in tbl_ledger_details
        $checkQuery = "SELECT COUNT(*) as count FROM tbl_ledger_details WHERE ledger_id = " . $customerId;
        $result = querySelectSingle($mysqli, $checkQuery);
        
        if ($result && $result['count'] > 0) {
            throw new Exception('Cannot delete student: Related ledger details exist. Please delete all related transactions first.');
        }
        
        // If no related records exist, proceed with deletion
        $query = "DELETE FROM tbl_general_ledgers WHERE id = " . $customerId;
        $result = queryExecute($mysqli, $query);
        
        if ($result) {
            error_log("Student deleted as customer with ID: $studentId");
            return true;
        } else {
            throw new Exception('Failed to delete customer');
        }
        
    } catch (Exception $e) {
        error_log("Error deleting student as customer: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Prepare customer data from student data
 */
function prepareCustomerData($data) {
    $name = trim($data['first_name'] . ' ' . $data['last_name']);
    
    // Handle structured class data
    if (isset($data['class']) && is_array($data['class'])) {
        $classInfo = $data['class'];
        $className = '';
        
        // Build class name from structured data
        if (isset($classInfo['class_name']) && !empty($classInfo['class_name'])) {
            $className = $classInfo['class_name'];
        }
        
        if (isset($classInfo['section_name']) && !empty($classInfo['section_name'])) {
            $className .= ' - ' . $classInfo['section_name'];
        }
        
        if (!empty($className)) {
            $name .= ' (' . $className . ')';
        }
    } 
    // Handle simple class string (backward compatibility)
    elseif (isset($data['class']) && !empty($data['class']) && is_string($data['class'])) {
        $name .= ' (' . $data['class'] . ')';
    }
    
    // Get email from parent if available
    $email = '';
    if (isset($data['parent']) && isset($data['parent']['email'])) {
        $email = $data['parent']['email'];
    }
    
    // Get phone from parent or emergency contact
    $phone = '';
    if (isset($data['parent']) && isset($data['parent']['phone'])) {
        $phone = $data['parent']['phone'];
    } elseif (isset($data['emergency_contact'])) {
        $phone = $data['emergency_contact'];
    }
    
    // Get address
    $address = '';
    if (isset($data['current_address'])) {
        $address = $data['current_address'];
    } elseif (isset($data['permanent_address'])) {
        $address = $data['permanent_address'];
    } elseif (isset($data['parent']) && isset($data['parent']['address'])) {
        $address = $data['parent']['address'];
    }
    
    return [
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'address' => $address,
        'reference_id' => $data['student_id']
    ];
}

// Close database connection
$mysqli->close();
?> 