import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PlusCircle, Wallet, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Transaction = {
  id: string;
  description: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
};

const CATEGORIES = [
  "Mutfak",
  "Ulaşım",
  "Kira/Fatura",
  "Eğlence",
  "Sağlık",
  "Eğitim",
  "Diğer"
];

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00C49F', '#FFBB28'];

export default function FinanceDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('davidata_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Diğer');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [searchTerm, setSearchTerm] = useState('');

  // Sync with localStorage
  React.useEffect(() => {
    localStorage.setItem('davidata_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = () => {
    if (!description || !amount) return;
    
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      description,
      amount: parseFloat(amount),
      category,
      type,
      date: new Date().toLocaleDateString('tr-TR'),
    };

    setTransactions([newTransaction, ...transactions]);
    setDescription('');
    setAmount('');
    
    // Simple success feedback (could be a toast)
    console.log('Transaction added successfully');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => 
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [transactions, searchTerm]);

  const totals = useMemo(() => {
    return transactions.reduce((acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    }, { income: 0, expense: 0 });
  }, [transactions]);

  const pieData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 min-h-screen relative">
      <header className="flex flex-col items-center justify-center space-y-2 mb-12">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-bold tracking-tighter text-white drop-shadow-lg"
        >
          DAVIData
        </motion.h1>
        <p className="text-purple-200 text-lg">Geleceğin Finans Takip Sistemi</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Bakiye Kartları */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-slate-900/40 backdrop-blur-xl border-white/10 text-white shadow-2xl ring-1 ring-white/10 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-purple-200">Toplam Bakiye</CardTitle>
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Wallet className="h-4 w-4 text-purple-400" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold tracking-tight">₺{(totals.income - totals.expense).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-slate-900/40 backdrop-blur-xl border-white/10 text-white shadow-2xl ring-1 ring-white/10 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-green-200">Toplam Gelir</CardTitle>
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-400" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-green-400 tracking-tight">₺{totals.income.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-slate-900/40 backdrop-blur-xl border-white/10 text-white shadow-2xl ring-1 ring-white/10 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-red-200">Toplam Gider</CardTitle>
              <div className="p-2 bg-red-500/20 rounded-lg">
                <TrendingDown className="h-4 w-4 text-red-400" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-red-400 tracking-tight">₺{totals.expense.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* İşlem Ekleme */}
        <Card className="bg-slate-900/90 backdrop-blur-md border-white/20 text-white shadow-2xl overflow-hidden">
          <CardHeader className="bg-purple-600/20">
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" />
              Yeni İşlem Ekle
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">İşlem Tipi</Label>
                <Select value={type === 'income' ? 'Gelir' : 'Gider'} onValueChange={(v: any) => setType(v === 'Gelir' ? 'income' : 'expense')}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Seçiniz" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gelir">Gelir</SelectItem>
                    <SelectItem value="Gider">Gider</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Kategori</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Seçiniz" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Açıklama</Label>
              <Input 
                id="description" 
                placeholder="Örn: Market alışverişi" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Miktar (₺)</Label>
              <Input 
                id="amount" 
                type="number" 
                placeholder="0.00" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
            <Button 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white transition-all transform hover:scale-[1.02]"
              onClick={addTransaction}
            >
              Ekle
            </Button>
          </CardContent>
        </Card>

        {/* Pasta Grafik */}
        <Card className="bg-slate-900/90 backdrop-blur-md border-white/20 text-white shadow-2xl min-h-[400px]">
          <CardHeader>
            <CardTitle>Gider Dağılımı</CardTitle>
            <CardDescription className="text-purple-200/60">Kategorilere göre harcamalarınız</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-purple-200/40 italic">
                Veri bulunmuyor. Harcama ekleyerek grafiği görüntüleyin.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* İşlem Geçmişi */}
      <Card className="bg-slate-900/40 backdrop-blur-xl border-white/10 text-white shadow-2xl overflow-hidden ring-1 ring-white/5">
        <CardHeader className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div>
            <CardTitle>İşlem Geçmişi</CardTitle>
            <CardDescription className="text-purple-200/60">Tüm gelir ve giderleriniz</CardDescription>
          </div>
          <div className="w-full md:w-72">
            <Input 
              placeholder="İşlem veya kategori ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/5 border-white/10 focus:ring-purple-500/50"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-purple-200">Tarih</TableHead>
                <TableHead className="text-purple-200">Açıklama</TableHead>
                <TableHead className="text-purple-200">Kategori</TableHead>
                <TableHead className="text-purple-200">Tip</TableHead>
                <TableHead className="text-right text-purple-200">Miktar</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="popLayout">
                {filteredTransactions.map((t) => (
                  <motion.tr 
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <TableCell className="font-medium">{t.date}</TableCell>
                    <TableCell>{t.description}</TableCell>
                    <TableCell>{t.category}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${t.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {t.type === 'income' ? 'Gelir' : 'Gider'}
                      </span>
                    </TableCell>
                    <TableCell className={`text-right font-bold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}₺{t.amount.toLocaleString('tr-TR')}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="hover:bg-red-500/20 hover:text-red-400"
                        onClick={() => deleteTransaction(t.id)}
                        aria-label={`${t.description} işlemini sil`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filteredTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-purple-200/40">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center space-y-2"
                    >
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-2">
                        <Wallet className="h-8 w-8 text-purple-500/20" />
                      </div>
                      <p className="text-lg font-medium">İşlem bulunamadı</p>
                      <p className="text-sm">Arama teriminizi değiştirin veya yeni bir işlem ekleyin.</p>
                    </motion.div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {transactions.length > 0 && (
            <div className="p-4 flex justify-end border-t border-white/5">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                onClick={() => {
                  if (confirm('Tüm verileri silmek istediğinize emin misiniz?')) {
                    setTransactions([]);
                  }
                }}
              >
                Tüm Verileri Temizle
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
