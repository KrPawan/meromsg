<?php
// Step 1: Authenticate the device
function authenticateDevice($deviceId, $apiKey, $tenantId = null) {
    $authData = [
        "deviceId" => $deviceId,
        "apiKey" => $apiKey
    ];
    
    // Add tenant ID if provided
    if ($tenantId) {
        $authData["tenantId"] = $tenantId;
    }

    $payload = json_encode($authData, JSON_UNESCAPED_SLASHES);

    $ch = curl_init('http://localhost:3000/api/biometric-device-auth');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Content-Length: ' . strlen($payload)
        ],
        CURLOPT_TIMEOUT => 20,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    
    if ($response === false) {
        die('cURL error: ' . curl_error($ch));
    }
    curl_close($ch);

    if ($httpCode === 200) {
        $result = json_decode($response, true);
        return $result['token'] ?? null;
    } else {
        echo "Authentication failed - HTTP $httpCode\n";
        echo $response . "\n";
        return null;
    }
}

// Step 2: Submit biometric data
function submitBiometricData($deviceId, $data, $deviceToken, $tenantId = null) {
    $postData = [
        "deviceId" => $deviceId,
        "data" => $data,
        "deviceToken" => $deviceToken
    ];
    
    // Add tenant ID if provided
    if ($tenantId) {
        $postData["tenantId"] = $tenantId;
    }

    $payload = json_encode($postData, JSON_UNESCAPED_SLASHES);

    $ch = curl_init('http://localhost:3000/api/biometric-device-data');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Content-Length: ' . strlen($payload)
        ],
        CURLOPT_TIMEOUT => 20,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    
    if ($response === false) {
        die('cURL error: ' . curl_error($ch));
    }
    curl_close($ch);

    echo "HTTP $httpCode\n";
    echo $response . "\n";
    
    return $httpCode === 200;
}

// Main execution
$deviceId = "12345"; // This matches your device in the system
$apiKey = "a5d3f9c1b4e2e87d1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4"; // This is the working API key
$tenantId = "d83dd2d2-6b96-11f0-9d7e-c0bfbeb0bd1f"; // Default tenant ID - this should match the device's tenant ID

echo "=== Biometric API Test ===\n";
echo "Device ID: $deviceId\n";
echo "API Key: $apiKey\n";
echo "Tenant ID: $tenantId\n\n";

// Sample biometric data
$biometricData = [
    [
        "student_id" => "123",    // Biometric ID from device (matches existing registration)
        "status" => 1,            // 1=CheckIn, 0=CheckOut
        "timestamp" => "2024-01-15T08:30:00Z" // UTC time
    ]
];

echo "Testing with biometric ID: 123 (should match existing registration)\n\n";

// Step 1: Authenticate device
echo "Authenticating device...\n";
$deviceToken = authenticateDevice($deviceId, $apiKey, $tenantId);

if ($deviceToken) {
    echo "Device authenticated successfully!\n";
    
    // Decode token to get tenant ID
    $decodedToken = json_decode(base64_decode($deviceToken), true);
    $actualTenantId = $decodedToken['tenantId'] ?? $tenantId;
    echo "Using tenant ID: $actualTenantId\n";
    
    // Step 2: Submit biometric data
    echo "Submitting biometric data...\n";
    $success = submitBiometricData($deviceId, $biometricData, $deviceToken, $actualTenantId);
    
    if ($success) {
        echo "Data submitted successfully!\n";
    } else {
        echo "Failed to submit data.\n";
    }
} else {
    echo "Device authentication failed!\n";
}
?> 