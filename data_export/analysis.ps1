# 读取订单数据，筛选2018年8月
$orders = Import-Csv 'olist_orders_dataset.csv' | Where-Object { $_.order_purchase_timestamp -like '2018-08*' }
$orderIds = $orders.order_id

# 读取商品数据
$products = Import-Csv 'olist_products_dataset.csv'

# 读取订单商品数据，筛选2018年8月的订单
$orderItems = Import-Csv 'olist_order_items_dataset.csv' | Where-Object { $orderIds -contains $_.order_id }

# 创建哈希表存储结果
$categoryStats = @{}

foreach ($item in $orderItems) {
    $product = $products | Where-Object { $_.product_id -eq $item.product_id }
    if ($product) {
        $category = $product.product_category_name
        $gmv = [double]$item.price + [double]$item.freight_value
        $orderId = $item.order_id
        
        if (-not $categoryStats.ContainsKey($category)) {
            $categoryStats[$category] = @{ gmv = 0; orders = @{} }
        }
        
        $categoryStats[$category].gmv += $gmv
        $categoryStats[$category].orders[$orderId] = $true
    }
}

# 输出结果
$result = @()
foreach ($category in $categoryStats.Keys) {
    $result += [PSCustomObject]@{
        product_category_name = $category
        total_gmv = [math]::Round($categoryStats[$category].gmv, 2)
        order_count = $categoryStats[$category].orders.Count
    }
}

$result | Sort-Object total_gmv -Descending | Format-Table -AutoSize

# 保存结果
$result | Sort-Object total_gmv -Descending | Export-Csv -Path 'result.csv' -NoTypeInformation -Encoding UTF8
Write-Host "结果已保存到 result.csv"
