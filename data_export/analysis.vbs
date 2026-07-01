Set fso = CreateObject("Scripting.FileSystemObject")

' 读取orders数据
Set ordersFile = fso.OpenTextFile("olist_orders_dataset.csv", 1)
ordersHeader = Split(ordersFile.ReadLine, ",")
Set orderDates = CreateObject("Scripting.Dictionary")

Do Until ordersFile.AtEndOfStream
    line = ordersFile.ReadLine
    parts = Split(line, ",")
    orderId = Replace(parts(0), """", "")
    timestamp = Replace(parts(3), """", "")
    ' 检查是否为2018年8月
    If Left(timestamp, 7) = "2018-08" Then
        orderDates(orderId) = timestamp
    End If
Loop
ordersFile.Close

' 读取products数据
Set productsFile = fso.OpenTextFile("olist_products_dataset.csv", 1)
productsHeader = Split(productsFile.ReadLine, ",")
Set productCategories = CreateObject("Scripting.Dictionary")

Do Until productsFile.AtEndOfStream
    line = productsFile.ReadLine
    parts = Split(line, ",")
    productId = Replace(parts(0), """", "")
    category = Replace(parts(1), """", "")
    productCategories(productId) = category
Loop
productsFile.Close

' 读取order_items数据并统计
Set orderItemsFile = fso.OpenTextFile("olist_order_items_dataset.csv", 1)
orderItemsHeader = Split(orderItemsFile.ReadLine, ",")
Set categoryStats = CreateObject("Scripting.Dictionary")
Set orderSet = CreateObject("Scripting.Dictionary")

Do Until orderItemsFile.AtEndOfStream
    line = orderItemsFile.ReadLine
    parts = Split(line, ",")
    orderId = Replace(parts(0), """", "")
    productId = Replace(parts(2), """", "")
    price = CDbl(Replace(parts(5), """", ""))
    freight = CDbl(Replace(parts(6), """", ""))
    
    ' 检查是否为2018年8月的订单
    If orderDates.Exists(orderId) Then
        ' 获取品类
        If productCategories.Exists(productId) Then
            category = productCategories(productId)
            
            ' 统计GMV和订单数
            If Not categoryStats.Exists(category) Then
                Set categoryStats(category) = Array(0, 0)
            End If
            
            stats = categoryStats(category)
            stats(0) = stats(0) + price + freight ' GMV
            
            ' 统计订单数（去重）
            orderKey = category & "|" & orderId
            If Not orderSet.Exists(orderKey) Then
                stats(1) = stats(1) + 1
                orderSet(orderKey) = True
            End If
            
            categoryStats(category) = stats
        End If
    End If
Loop
orderItemsFile.Close

' 排序并输出
Set sortedKeys = CreateObject("System.Collections.ArrayList")
For Each key In categoryStats.Keys
    sortedKeys.Add key
Next

' 按GMV降序排序
For i = 0 To sortedKeys.Count - 2
    For j = i + 1 To sortedKeys.Count - 1
        statsI = categoryStats(sortedKeys(i))
        statsJ = categoryStats(sortedKeys(j))
        If statsI(0) < statsJ(0) Then
            temp = sortedKeys(i)
            sortedKeys(i) = sortedKeys(j)
            sortedKeys(j) = temp
        End If
    Next
Next

' 写入结果文件
Set outputFile = fso.CreateTextFile("result.txt", True)
outputFile.WriteLine "product_category_name,total_gmv,order_count"
For Each category In sortedKeys
    stats = categoryStats(category)
    outputFile.WriteLine """" & category & """," & Round(stats(0), 2) & "," & stats(1)
Next
outputFile.Close

WScript.Echo "Done! Result saved to result.txt"
