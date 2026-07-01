$orderIds = @{}
Get-Content 'olist_orders_dataset.csv' | ForEach-Object {
    if ($_ -match '^"([^"]+)",.*2018-08') {
        $orderIds[$matches[1]] = $true
    }
}

$products = @{}
Get-Content 'olist_products_dataset.csv' | Select-Object -Skip 1 | ForEach-Object {
    $parts = $_.Split(',')
    $productId = $parts[0].Trim('"')
    $category = $parts[1].Trim('"')
    $products[$productId] = $category
}

$categoryStats = @{}
Get-Content 'olist_order_items_dataset.csv' | Select-Object -Skip 1 | ForEach-Object {
    $parts = $_.Split(',')
    $orderId = $parts[0].Trim('"')
    if ($orderIds.ContainsKey($orderId)) {
        $productId = $parts[2].Trim('"')
        if ($products.ContainsKey($productId)) {
            $category = $products[$productId]
            $price = [double]($parts[5].Trim('"'))
            $freight = [double]($parts[6].Trim('"'))
            $gmv = $price + $freight
            if (-not $categoryStats.ContainsKey($category)) {
                $categoryStats[$category] = @{ gmv = 0; orders = @{} }
            }
            $categoryStats[$category].gmv += $gmv
            $categoryStats[$category].orders[$orderId] = $true
        }
    }
}

Set-Content -Path 'result.txt' -Value 'product_category_name,total_gmv,order_count'
$categoryStats.GetEnumerator() | Sort-Object { $_.Value.gmv } -Descending | ForEach-Object {
    $totalGmv = [math]::Round($_.Value.gmv, 2)
    $orderCount = $_.Value.orders.Count
    Add-Content -Path 'result.txt' -Value "`"$($_.Key)`",$totalGmv,$orderCount"
}
