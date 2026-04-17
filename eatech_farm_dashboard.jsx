import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BarChart3, Boxes, Calculator, Clock3, Package, Printer, ShoppingCart, Truck, Settings, Plus, Search, Filter, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';

const currency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value || 0));

const statusColors = {
  'Novo Pedido': 'bg-blue-100 text-blue-700 border-blue-200',
  'Em Produção': 'bg-amber-100 text-amber-700 border-amber-200',
  Finalizado: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Enviado: 'bg-violet-100 text-violet-700 border-violet-200',
  Atrasado: 'bg-red-100 text-red-700 border-red-200',
};

const queueColors = {
  Fila: 'bg-slate-100 text-slate-700',
  Imprimindo: 'bg-cyan-100 text-cyan-700',
  Pausado: 'bg-orange-100 text-orange-700',
  Concluído: 'bg-emerald-100 text-emerald-700',
};

const initialOrders = [
  {
    id: 'PED-1024',
    customer: 'Cliente Shopee',
    product: 'Tony Tony Chopper 20cm',
    channel: 'Shopee',
    status: 'Em Produção',
    due: '2026-04-18',
    value: 139.9,
    priority: 'Alta',
  },
  {
    id: 'PED-1025',
    customer: 'Cliente TikTok',
    product: 'Kit BTS Show',
    channel: 'TikTok Shop',
    status: 'Novo Pedido',
    due: '2026-04-19',
    value: 89.9,
    priority: 'Média',
  },
  {
    id: 'PED-1026',
    customer: 'Cliente Instagram',
    product: 'Majin Boo 25cm',
    channel: 'Instagram',
    status: 'Finalizado',
    due: '2026-04-17',
    value: 159.9,
    priority: 'Alta',
  },
  {
    id: 'PED-1027',
    customer: 'Cliente Shopee',
    product: 'Caneca personalizada + chaveiro',
    channel: 'Shopee',
    status: 'Enviado',
    due: '2026-04-16',
    value: 59.9,
    priority: 'Baixa',
  },
];

const initialQueue = [
  {
    id: 'IMP-01',
    file: 'chopper_v2.3mf',
    printer: 'Bambu Lab A1',
    material: 'PLA Branco',
    time: 20,
    grams: 280,
    progress: 62,
    status: 'Imprimindo',
  },
  {
    id: 'IMP-02',
    file: 'majinboo_25cm.3mf',
    printer: 'Bambu Lab A1',
    material: 'PLA Rosa',
    time: 16,
    grams: 240,
    progress: 0,
    status: 'Fila',
  },
  {
    id: 'IMP-03',
    file: 'base_bts_show.3mf',
    printer: 'Bambu Lab A1',
    material: 'PLA Roxo',
    time: 4,
    grams: 55,
    progress: 0,
    status: 'Fila',
  },
];

const initialInventory = [
  { name: 'PLA Branco', stock: 1.8, min: 1, unit: 'kg' },
  { name: 'PLA Preto', stock: 0.9, min: 1, unit: 'kg' },
  { name: 'PLA Rosa', stock: 0.6, min: 0.8, unit: 'kg' },
  { name: 'Caixas envio P', stock: 38, min: 20, unit: 'un' },
  { name: 'Chaveiros brinde', stock: 17, min: 15, unit: 'un' },
];

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
          <div className="rounded-2xl bg-sky-50 p-3 text-sky-700">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function EatechFarmDashboard() {
  const [orders, setOrders] = useState(initialOrders);
  const [queue, setQueue] = useState(initialQueue);
  const [inventory] = useState(initialInventory);
  const [search, setSearch] = useState('');
  const [newOrder, setNewOrder] = useState({
    customer: '',
    product: '',
    channel: 'Shopee',
    value: '',
    due: '',
    priority: 'Média',
  });

  const [calc, setCalc] = useState({
    spoolPrice: 100,
    spoolWeight: 1000,
    gramsUsed: 280,
    printHours: 20,
    printerPower: 0.095,
    energyCost: 0.95,
    labor: 18,
    extras: 8,
    shipping: 0,
    taxPercent: 8,
    marketplacePercent: 20,
    wastePercent: 5,
    profitPercent: 35,
  });

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const target = `${order.id} ${order.customer} ${order.product} ${order.channel}`.toLowerCase();
      return target.includes(search.toLowerCase());
    });
  }, [orders, search]);

  const dashboard = useMemo(() => {
    const revenue = orders.reduce((acc, item) => acc + item.value, 0);
    const inProduction = orders.filter((item) => item.status === 'Em Produção').length;
    const finishedToday = orders.filter((item) => item.status === 'Finalizado').length;
    const shipped = orders.filter((item) => item.status === 'Enviado').length;
    return { revenue, inProduction, finishedToday, shipped };
  }, [orders]);

  const inventoryAlerts = inventory.filter((item) => item.stock <= item.min);

  const calcResult = useMemo(() => {
    const filamentCost = (calc.spoolPrice / calc.spoolWeight) * calc.gramsUsed;
    const energyCost = calc.printHours * calc.printerPower * calc.energyCost;
    const baseCost = filamentCost + energyCost + Number(calc.labor) + Number(calc.extras) + Number(calc.shipping);
    const wasteValue = baseCost * (Number(calc.wastePercent) / 100);
    const adjustedCost = baseCost + wasteValue;
    const percentageFees = Number(calc.taxPercent) + Number(calc.marketplacePercent) + Number(calc.profitPercent);
    const suggestedPrice = adjustedCost / (1 - percentageFees / 100);

    return {
      filamentCost,
      energyCost,
      baseCost,
      wasteValue,
      adjustedCost,
      suggestedPrice,
      minimumPrice: adjustedCost / (1 - (Number(calc.taxPercent) + Number(calc.marketplacePercent)) / 100),
    };
  }, [calc]);

  const addOrder = () => {
    if (!newOrder.customer || !newOrder.product || !newOrder.value || !newOrder.due) return;
    const order = {
      id: `PED-${1000 + orders.length + 28}`,
      customer: newOrder.customer,
      product: newOrder.product,
      channel: newOrder.channel,
      status: 'Novo Pedido',
      due: newOrder.due,
      value: Number(newOrder.value),
      priority: newOrder.priority,
    };
    setOrders([order, ...orders]);
    setNewOrder({ customer: '', product: '', channel: 'Shopee', value: '', due: '', priority: 'Média' });
  };

  const moveOrderStatus = (id, nextStatus) => {
    setOrders((current) => current.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)));
  };

  const updateQueueStatus = (id, nextStatus) => {
    setQueue((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: nextStatus,
              progress: nextStatus === 'Concluído' ? 100 : item.progress,
            }
          : item
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        <div className="mb-6 overflow-hidden rounded-[32px] bg-gradient-to-r from-sky-700 via-cyan-600 to-blue-500 p-6 text-white shadow-lg">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
                <Zap className="h-4 w-4" /> Painel inteligente da farm
              </div>
              <h1 className="mt-4 text-3xl font-bold md:text-4xl">Eatech Farm Control</h1>
              <p className="mt-2 max-w-2xl text-sm text-blue-50 md:text-base">
                Sistema de gestão para pedidos, produção, fila de impressão, estoque e precificação da sua farm 3D.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:min-w-[340px]">
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-blue-100">Pedidos ativos</p>
                <p className="mt-2 text-2xl font-bold">{orders.length}</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                <p className="text-xs text-blue-100">Impressões na fila</p>
                <p className="mt-2 text-2xl font-bold">{queue.length}</p>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="overflow-x-auto">
            <TabsList className="grid min-w-[980px] grid-cols-6 rounded-2xl bg-white p-2 shadow-sm">
              <TabsTrigger value="dashboard" className="rounded-xl gap-2"><BarChart3 className="h-4 w-4" />Dashboard</TabsTrigger>
              <TabsTrigger value="orders" className="rounded-xl gap-2"><ShoppingCart className="h-4 w-4" />Pedidos</TabsTrigger>
              <TabsTrigger value="queue" className="rounded-xl gap-2"><Printer className="h-4 w-4" />Fila 3D</TabsTrigger>
              <TabsTrigger value="calculator" className="rounded-xl gap-2"><Calculator className="h-4 w-4" />Calculadora</TabsTrigger>
              <TabsTrigger value="inventory" className="rounded-xl gap-2"><Boxes className="h-4 w-4" />Estoque</TabsTrigger>
              <TabsTrigger value="settings" className="rounded-xl gap-2"><Settings className="h-4 w-4" />Configurações</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Faturamento previsto" value={currency(dashboard.revenue)} icon={BarChart3} description="Total de pedidos cadastrados" />
              <StatCard title="Em produção" value={dashboard.inProduction} icon={Printer} description="Pedidos em andamento agora" />
              <StatCard title="Finalizados" value={dashboard.finishedToday} icon={CheckCircle2} description="Prontos para embalagem" />
              <StatCard title="Enviados" value={dashboard.shipped} icon={Truck} description="Pedidos já despachados" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Visão geral operacional</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Pedidos novos</p>
                      <p className="mt-2 text-2xl font-bold">{orders.filter((o) => o.status === 'Novo Pedido').length}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Fila de impressão</p>
                      <p className="mt-2 text-2xl font-bold">{queue.filter((o) => o.status === 'Fila').length}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Itens com alerta</p>
                      <p className="mt-2 text-2xl font-bold">{inventoryAlerts.length}</p>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-dashed border-slate-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Impressão atual</p>
                        <p className="text-sm text-slate-500">{queue[0].file} • {queue[0].material}</p>
                      </div>
                      <Badge className={`${queueColors[queue[0].status]} border-0`}>{queue[0].status}</Badge>
                    </div>
                    <Progress value={queue[0].progress} className="h-3" />
                    <div className="mt-2 flex items-center justify-between text-sm text-slate-500">
                      <span>{queue[0].progress}% concluído</span>
                      <span>{queue[0].time}h estimadas</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Alertas rápidos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {inventoryAlerts.length === 0 ? (
                    <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">Estoque saudável. Nenhum item abaixo do mínimo.</div>
                  ) : (
                    inventoryAlerts.map((item) => (
                      <div key={item.name} className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
                        <AlertCircle className="mt-0.5 h-4 w-4" />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm">Disponível: {item.stock}{item.unit} • Mínimo: {item.min}{item.unit}</p>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <CardTitle className="text-lg">Pedidos</CardTitle>
                  <div className="flex w-full gap-3 md:w-auto">
                    <div className="relative w-full md:w-80">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pedido, cliente ou canal" className="rounded-2xl pl-9" />
                    </div>
                    <Button variant="outline" className="rounded-2xl"><Filter className="mr-2 h-4 w-4" />Filtrar</Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-lg font-semibold">{order.product}</p>
                            <Badge className={`border ${statusColors[order.status]}`}>{order.status}</Badge>
                          </div>
                          <p className="mt-1 text-sm text-slate-500">{order.id} • {order.customer} • {order.channel}</p>
                          <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                            <span><strong>Entrega:</strong> {order.due}</span>
                            <span><strong>Prioridade:</strong> {order.priority}</span>
                            <span><strong>Valor:</strong> {currency(order.value)}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" className="rounded-2xl" onClick={() => moveOrderStatus(order.id, 'Em Produção')}>Produção</Button>
                          <Button size="sm" variant="outline" className="rounded-2xl" onClick={() => moveOrderStatus(order.id, 'Finalizado')}>Finalizar</Button>
                          <Button size="sm" className="rounded-2xl bg-sky-600 hover:bg-sky-700" onClick={() => moveOrderStatus(order.id, 'Enviado')}>Enviar</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Novo pedido</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input placeholder="Nome do cliente" value={newOrder.customer} onChange={(e) => setNewOrder({ ...newOrder, customer: e.target.value })} className="rounded-2xl" />
                  <Input placeholder="Produto" value={newOrder.product} onChange={(e) => setNewOrder({ ...newOrder, product: e.target.value })} className="rounded-2xl" />
                  <div className="grid grid-cols-2 gap-3">
                    <Select value={newOrder.channel} onValueChange={(value) => setNewOrder({ ...newOrder, channel: value })}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Canal" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Shopee">Shopee</SelectItem>
                        <SelectItem value="TikTok Shop">TikTok Shop</SelectItem>
                        <SelectItem value="Instagram">Instagram</SelectItem>
                        <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={newOrder.priority} onValueChange={(value) => setNewOrder({ ...newOrder, priority: value })}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Prioridade" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Alta">Alta</SelectItem>
                        <SelectItem value="Média">Média</SelectItem>
                        <SelectItem value="Baixa">Baixa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input type="number" placeholder="Valor" value={newOrder.value} onChange={(e) => setNewOrder({ ...newOrder, value: e.target.value })} className="rounded-2xl" />
                    <Input type="date" value={newOrder.due} onChange={(e) => setNewOrder({ ...newOrder, due: e.target.value })} className="rounded-2xl" />
                  </div>
                  <Button onClick={addOrder} className="w-full rounded-2xl bg-sky-600 hover:bg-sky-700"><Plus className="mr-2 h-4 w-4" />Adicionar pedido</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="queue" className="space-y-6">
            <Card className="rounded-3xl border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Fila de impressão 3D</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-2">
                {queue.map((job) => (
                  <div key={job.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{job.file}</p>
                        <p className="mt-1 text-sm text-slate-500">{job.printer} • {job.material}</p>
                      </div>
                      <Badge className={`${queueColors[job.status]} border-0`}>{job.status}</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                      <div className="rounded-2xl bg-white p-3"><strong>Tempo:</strong> {job.time}h</div>
                      <div className="rounded-2xl bg-white p-3"><strong>Material:</strong> {job.grams}g</div>
                    </div>
                    <div className="mt-4">
                      <Progress value={job.progress} className="h-3" />
                      <p className="mt-2 text-xs text-slate-500">{job.progress}% concluído</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" className="rounded-2xl" onClick={() => updateQueueStatus(job.id, 'Imprimindo')}>Iniciar</Button>
                      <Button size="sm" variant="outline" className="rounded-2xl" onClick={() => updateQueueStatus(job.id, 'Pausado')}>Pausar</Button>
                      <Button size="sm" className="rounded-2xl bg-emerald-600 hover:bg-emerald-700" onClick={() => updateQueueStatus(job.id, 'Concluído')}>Concluir</Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calculator" className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Calculadora Eatech</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  {[
                    ['Preço do filamento (kg)', 'spoolPrice'],
                    ['Peso do rolo (g)', 'spoolWeight'],
                    ['Material usado (g)', 'gramsUsed'],
                    ['Horas de impressão', 'printHours'],
                    ['Potência da impressora (kW)', 'printerPower'],
                    ['Energia por kWh', 'energyCost'],
                    ['Mão de obra', 'labor'],
                    ['Custos extras', 'extras'],
                    ['Frete', 'shipping'],
                    ['Imposto %', 'taxPercent'],
                    ['Marketplace %', 'marketplacePercent'],
                    ['Perdas %', 'wastePercent'],
                    ['Lucro %', 'profitPercent'],
                  ].map(([label, key]) => (
                    <div key={key}>
                      <label className="mb-2 block text-sm font-medium text-slate-600">{label}</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={calc[key]}
                        onChange={(e) => setCalc({ ...calc, [key]: Number(e.target.value) })}
                        className="rounded-2xl"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Resultado</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between"><span className="text-slate-500">Custo do filamento</span><strong>{currency(calcResult.filamentCost)}</strong></div>
                  <div className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between"><span className="text-slate-500">Custo de energia</span><strong>{currency(calcResult.energyCost)}</strong></div>
                  <div className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between"><span className="text-slate-500">Custo base</span><strong>{currency(calcResult.baseCost)}</strong></div>
                  <div className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between"><span className="text-slate-500">Reserva de perdas</span><strong>{currency(calcResult.wasteValue)}</strong></div>
                  <div className="rounded-2xl bg-amber-50 p-4 flex items-center justify-between text-amber-800"><span>Preço mínimo</span><strong>{currency(calcResult.minimumPrice)}</strong></div>
                  <div className="rounded-2xl bg-emerald-50 p-4 flex items-center justify-between text-emerald-800"><span>Preço sugerido</span><strong>{currency(calcResult.suggestedPrice)}</strong></div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6">
            <Card className="rounded-3xl border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Controle de estoque</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {inventory.map((item) => {
                  const low = item.stock <= item.min;
                  return (
                    <div key={item.name} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{item.name}</p>
                        <Badge className={`${low ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'} border-0`}>
                          {low ? 'Baixo' : 'OK'}
                        </Badge>
                      </div>
                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <div className="flex justify-between"><span>Disponível</span><strong>{item.stock} {item.unit}</strong></div>
                        <div className="flex justify-between"><span>Mínimo</span><strong>{item.min} {item.unit}</strong></div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Configurações da farm</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input defaultValue="Eatech 3D Code" className="rounded-2xl" />
                  <Input defaultValue="Bambu Lab A1" className="rounded-2xl" />
                  <Input defaultValue="PLA" className="rounded-2xl" />
                  <Textarea defaultValue="Painel de controle da farm de impressão 3D com foco em pedidos, produção, estoque e preço de venda." className="min-h-[120px] rounded-2xl" />
                  <Button className="rounded-2xl bg-sky-600 hover:bg-sky-700">Salvar configurações</Button>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Próximas automações</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  <div className="rounded-2xl bg-slate-50 p-4">Integração com Shopee para puxar pedidos automaticamente</div>
                  <div className="rounded-2xl bg-slate-50 p-4">Integração com TikTok Shop para status e envio</div>
                  <div className="rounded-2xl bg-slate-50 p-4">Integração com Bling para NF e etiquetas</div>
                  <div className="rounded-2xl bg-slate-50 p-4">Fila inteligente por cor, material e tempo de impressão</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
