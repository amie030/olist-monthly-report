from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class MetricData(BaseModel):
    value: float
    change: float
    trend: str


class KPIData(BaseModel):
    gmv: MetricData
    orderCount: MetricData
    conversionRate: MetricData
    activeUsers: MetricData


class AIInsight(BaseModel):
    id: str
    title: str
    content: str
    severity: str
    date: str


class RiskAlert(BaseModel):
    id: str
    type: str
    title: str
    description: str
    severity: str
    productName: Optional[str] = None
    productId: Optional[str] = None


class SalesTrend(BaseModel):
    date: str
    sales: int
    gmv: float
    orders: int


class TopProduct(BaseModel):
    id: int
    name: str
    category: str
    sales: int
    revenue: float
    growth: float


class ForecastData(BaseModel):
    date: str
    predicted: float
    lower: float
    upper: float


class ProductForecast(BaseModel):
    productId: int
    productName: str
    category: str
    currentInventory: int
    predictedDemand: int
    riskLevel: str
    suggestedQuantity: int


class Reasoning(BaseModel):
    calculationLogic: str
    dataScope: str
    timeRange: str
    predictionModel: str
    riskCalculation: str


class ReplenishmentItem(BaseModel):
    id: str
    productId: int
    productName: str
    category: str
    currentInventory: int
    predictedSales: int
    riskLevel: str
    aiSuggestion: str
    reasoning: Reasoning


class UserSegment(BaseModel):
    id: str
    name: str
    count: int
    percentage: float
    avgSpent: float
    avgOrders: float


class ChurnRiskUser(BaseModel):
    userId: int
    username: str
    lastActive: str
    totalOrders: int
    totalSpent: float
    churnScore: float
    riskFactors: List[str]


class InsightData(BaseModel):
    label: str
    value: str


class KeyInsight(BaseModel):
    title: str
    description: str
    data: List[InsightData]


class InventoryRisk(BaseModel):
    count: int
    items: List[str]


class UserRisk(BaseModel):
    count: int
    trend: str


class RiskSummary(BaseModel):
    inventory: InventoryRisk
    users: UserRisk


class AIRecommendation(BaseModel):
    priority: str
    title: str
    description: str
    expectedImpact: str


class WeeklyReport(BaseModel):
    period: str
    gmvChange: float
    orderChange: float
    keyInsights: List[KeyInsight]
    riskSummary: RiskSummary
    aiRecommendations: List[AIRecommendation]


class MetricDefinition(BaseModel):
    name: str
    definition: str
    formula: str
    scope: str
    includes: List[str]
    excludes: List[str]
    updateFrequency: str


class DataReference(BaseModel):
    metric: str
    value: str
    definition: str


class AIChatMessage(BaseModel):
    id: str
    role: str
    content: str
    timestamp: str
    dataReferences: Optional[List[DataReference]] = None
    suggestions: Optional[List[str]] = None


class AIChatRequest(BaseModel):
    message: str
    context: Optional[dict] = None
