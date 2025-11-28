import { useEffect, useState } from 'react';
import { format, subDays, startOfWeek, endOfWeek, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  Activity,
  Utensils,
  TrendingUp,
  TrendingDown,
  Target,
  Calendar,
  Dumbbell,
  Scale,
  Plus,
  Flame,
  Heart,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import type { Workout, Ernaehrung, Ziel, Koerperdaten, Uebung, WorkoutLog } from '@/types/fitness';
import {
  WorkoutsAPI,
  ErnaehrungAPI,
  ZieleAPI,
  KoerperdatenAPI,
  UebungenAPI,
  WorkoutLogsAPI,
  extractRecordId,
} from '@/services/api';
import {
  TRAININGSTYP_LABELS,
  STIMMUNG_LABELS,
  MAHLZEIT_TYP_LABELS,
  MUSKELGRUPPE_LABELS,
} from '@/types/fitness';

// Chart Farben
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

export default function Dashboard() {
  // State für alle Daten
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [ernaehrung, setErnaehrung] = useState<Ernaehrung[]>([]);
  const [ziele, setZiele] = useState<Ziel[]>([]);
  const [koerperdaten, setKoerperdaten] = useState<Koerperdaten[]>([]);
  const [uebungen, setUebungen] = useState<Uebung[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog States für schnelle Aktionen
  const [workoutDialogOpen, setWorkoutDialogOpen] = useState(false);
  const [mahlzeitDialogOpen, setMahlzeitDialogOpen] = useState(false);
  const [gewichtDialogOpen, setGewichtDialogOpen] = useState(false);

  // Form States
  const [workoutForm, setWorkoutForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    typ: 'push' as Workout['fields']['typ'],
    dauer_minuten: 60,
    stimmung: 'gut' as Workout['fields']['stimmung'],
    rest_day: false,
  });

  const [mahlzeitForm, setMahlzeitForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    mahlzeit_typ: 'mittagessen' as Ernaehrung['fields']['mahlzeit_typ'],
    beschreibung: '',
    kalorien: 0,
    protein: 0,
    carbs: 0,
    fett: 0,
  });

  const [gewichtForm, setGewichtForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    gewicht_kg: 0,
    kfa_geschaetzt: 0,
  });

  // Daten laden
  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      setLoading(true);
      setError(null);

      const [
        workoutsData,
        ernaehrungData,
        zieleData,
        koerperdatenData,
        uebungenData,
        workoutLogsData,
      ] = await Promise.all([
        WorkoutsAPI.getAll(),
        ErnaehrungAPI.getAll(),
        ZieleAPI.getAll(),
        KoerperdatenAPI.getAll(),
        UebungenAPI.getAll(),
        WorkoutLogsAPI.getAll(),
      ]);

      setWorkouts(workoutsData);
      setErnaehrung(ernaehrungData);
      setZiele(zieleData);
      setKoerperdaten(koerperdatenData);
      setUebungen(uebungenData);
      setWorkoutLogs(workoutLogsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
      console.error('Fehler beim Laden:', err);
    } finally {
      setLoading(false);
    }
  }

  // Workout erstellen
  async function handleCreateWorkout() {
    try {
      await WorkoutsAPI.create(workoutForm);
      setWorkoutDialogOpen(false);
      await loadAllData();

      // Reset Form
      setWorkoutForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        typ: 'push',
        dauer_minuten: 60,
        stimmung: 'gut',
        rest_day: false,
      });
    } catch (err) {
      console.error('Fehler beim Erstellen des Workouts:', err);
      alert('Fehler beim Erstellen des Workouts: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    }
  }

  // Mahlzeit erstellen
  async function handleCreateMahlzeit() {
    try {
      await ErnaehrungAPI.create(mahlzeitForm);
      setMahlzeitDialogOpen(false);
      await loadAllData();

      // Reset Form
      setMahlzeitForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        mahlzeit_typ: 'mittagessen',
        beschreibung: '',
        kalorien: 0,
        protein: 0,
        carbs: 0,
        fett: 0,
      });
    } catch (err) {
      console.error('Fehler beim Erstellen der Mahlzeit:', err);
      alert('Fehler beim Erstellen der Mahlzeit: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    }
  }

  // Gewicht erfassen
  async function handleCreateGewicht() {
    try {
      await KoerperdatenAPI.create({
        datum: gewichtForm.datum,
        gewicht_kg: gewichtForm.gewicht_kg,
        kfa_geschaetzt: gewichtForm.kfa_geschaetzt,
        brustumfang: 0,
        taillenumfang: 0,
        hueftumfang: 0,
        armumfang: 0,
        beinumfang: 0,
        notizen: '',
      });
      setGewichtDialogOpen(false);
      await loadAllData();

      // Reset Form
      setGewichtForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        gewicht_kg: 0,
        kfa_geschaetzt: 0,
      });
    } catch (err) {
      console.error('Fehler beim Erfassen des Gewichts:', err);
      alert('Fehler beim Erfassen des Gewichts: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    }
  }

  // ========================================
  // KPI Berechnungen
  // ========================================

  // Aktives Ziel
  const activeGoal = ziele.find(z => z.fields.status === 'aktiv');

  // Heutige Daten
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayWorkouts = workouts.filter(w => w.fields.datum === today);
  const todayMeals = ernaehrung.filter(e => e.fields.datum === today);

  // Diese Woche
  const weekStart = format(startOfWeek(new Date(), { locale: de }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(new Date(), { locale: de }), 'yyyy-MM-dd');
  const thisWeekWorkouts = workouts.filter(w => w.fields.datum >= weekStart && w.fields.datum <= weekEnd && !w.fields.rest_day);

  // Letzten 7 Tage
  const last7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'));
  const last7DaysWorkouts = workouts.filter(w => last7Days.includes(w.fields.datum));

  // Heutige Kalorien & Protein
  const todayCalories = todayMeals.reduce((sum, m) => sum + (m.fields.kalorien || 0), 0);
  const todayProtein = todayMeals.reduce((sum, m) => sum + (m.fields.protein || 0), 0);

  // Aktuelles Gewicht
  const sortedGewicht = [...koerperdaten].sort((a, b) =>
    new Date(b.fields.datum).getTime() - new Date(a.fields.datum).getTime()
  );
  const currentWeight = sortedGewicht[0]?.fields.gewicht_kg || 0;
  const previousWeight = sortedGewicht[1]?.fields.gewicht_kg || 0;
  const weightChange = currentWeight - previousWeight;

  // Durchschnittliche Trainingsdauer
  const avgWorkoutDuration = last7DaysWorkouts.length > 0
    ? Math.round(last7DaysWorkouts.reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0) / last7DaysWorkouts.length)
    : 0;

  // Top Übungen (basierend auf Workout-Logs)
  const exerciseStats: Record<string, { count: number; totalVolume: number; name: string }> = {};

  workoutLogs.forEach(log => {
    const uebungId = extractRecordId(log.fields.uebung);
    if (!uebungId) return; // Skip wenn keine Übung referenziert

    const uebung = uebungen.find(u => u.record_id === uebungId);
    if (!uebung) return;

    if (!exerciseStats[uebungId]) {
      exerciseStats[uebungId] = {
        count: 0,
        totalVolume: 0,
        name: uebung.fields.name,
      };
    }

    exerciseStats[uebungId].count++;
    exerciseStats[uebungId].totalVolume += (log.fields.gewicht || 0) * (log.fields.wiederholungen || 0);
  });

  const topExercises = Object.values(exerciseStats)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Chart Daten: Gewichtsverlauf
  const gewichtChartData = [...koerperdaten]
    .sort((a, b) => new Date(a.fields.datum).getTime() - new Date(b.fields.datum).getTime())
    .slice(-14)
    .map(k => ({
      datum: format(parseISO(k.fields.datum), 'dd.MM', { locale: de }),
      gewicht: k.fields.gewicht_kg,
      kfa: k.fields.kfa_geschaetzt,
    }));

  // Chart Daten: Kalorien letzte 7 Tage
  const kalorienChartData = last7Days.reverse().map(date => {
    const meals = ernaehrung.filter(e => e.fields.datum === date);
    const kalorien = meals.reduce((sum, m) => sum + (m.fields.kalorien || 0), 0);
    const protein = meals.reduce((sum, m) => sum + (m.fields.protein || 0), 0);
    return {
      datum: format(parseISO(date), 'dd.MM', { locale: de }),
      kalorien,
      protein,
      ziel_kalorien: activeGoal?.fields.taeglich_kalorien || 0,
      ziel_protein: activeGoal?.fields.taeglich_protein || 0,
    };
  });

  // Chart Daten: Trainingstyp Verteilung
  const trainingsTypVerteilung = Object.entries(
    workouts.reduce((acc, w) => {
      const typ = w.fields.typ;
      acc[typ] = (acc[typ] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([typ, count]) => ({
    name: TRAININGSTYP_LABELS[typ] || typ,
    value: count,
  }));

  // Chart Daten: Muskelgruppen Verteilung
  const muskelgruppenVerteilung = Object.entries(
    uebungen.reduce((acc, u) => {
      const gruppe = u.fields.muskelgruppe;
      acc[gruppe] = (acc[gruppe] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([gruppe, count]) => ({
    name: MUSKELGRUPPE_LABELS[gruppe] || gruppe,
    value: count,
  }));

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <div className="text-center space-y-4">
          <Activity className="h-16 w-16 animate-pulse text-blue-600 mx-auto" />
          <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
            Dashboard wird geladen...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-6 w-6" />
              Fehler beim Laden
            </CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={loadAllData} className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Empty State (keine Daten)
  const hasData = workouts.length > 0 || ernaehrung.length > 0 || koerperdaten.length > 0;

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8 py-16">
            <Activity className="h-24 w-24 text-blue-600 mx-auto" />
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
                Willkommen beim Fitness & Ernährungs-Tracker!
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Starte deine Fitness-Reise, indem du dein erstes Workout, deine erste Mahlzeit oder dein aktuelles Gewicht erfasst.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-8">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-6 w-6 text-blue-600" />
                    Workout
                  </CardTitle>
                  <CardDescription>Erfasse deine Trainingseinheit</CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={workoutDialogOpen} onOpenChange={setWorkoutDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Workout erfassen
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Neues Workout erfassen</DialogTitle>
                        <DialogDescription>Erfasse die Details deiner Trainingseinheit</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="workout-datum">Datum</Label>
                          <Input
                            id="workout-datum"
                            type="date"
                            value={workoutForm.datum}
                            onChange={(e) => setWorkoutForm({ ...workoutForm, datum: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="workout-typ">Trainingstyp</Label>
                          <Select value={workoutForm.typ} onValueChange={(value) => setWorkoutForm({ ...workoutForm, typ: value as any })}>
                            <SelectTrigger id="workout-typ">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(TRAININGSTYP_LABELS).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="workout-dauer">Dauer (Minuten)</Label>
                          <Input
                            id="workout-dauer"
                            type="number"
                            value={workoutForm.dauer_minuten}
                            onChange={(e) => setWorkoutForm({ ...workoutForm, dauer_minuten: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="workout-stimmung">Stimmung</Label>
                          <Select value={workoutForm.stimmung} onValueChange={(value) => setWorkoutForm({ ...workoutForm, stimmung: value as any })}>
                            <SelectTrigger id="workout-stimmung">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(STIMMUNG_LABELS).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setWorkoutDialogOpen(false)}>
                          Abbrechen
                        </Button>
                        <Button onClick={handleCreateWorkout}>
                          Workout speichern
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Utensils className="h-6 w-6 text-green-600" />
                    Mahlzeit
                  </CardTitle>
                  <CardDescription>Tracke deine Ernährung</CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={mahlzeitDialogOpen} onOpenChange={setMahlzeitDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Mahlzeit erfassen
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Neue Mahlzeit erfassen</DialogTitle>
                        <DialogDescription>Erfasse die Details deiner Mahlzeit</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-2">
                          <Label htmlFor="mahlzeit-datum">Datum</Label>
                          <Input
                            id="mahlzeit-datum"
                            type="date"
                            value={mahlzeitForm.datum}
                            onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, datum: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mahlzeit-typ">Mahlzeitentyp</Label>
                          <Select value={mahlzeitForm.mahlzeit_typ} onValueChange={(value) => setMahlzeitForm({ ...mahlzeitForm, mahlzeit_typ: value as any })}>
                            <SelectTrigger id="mahlzeit-typ">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(MAHLZEIT_TYP_LABELS).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mahlzeit-beschreibung">Beschreibung</Label>
                          <Textarea
                            id="mahlzeit-beschreibung"
                            value={mahlzeitForm.beschreibung}
                            onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, beschreibung: e.target.value })}
                            placeholder="Was hast du gegessen?"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="mahlzeit-kalorien">Kalorien (kcal)</Label>
                            <Input
                              id="mahlzeit-kalorien"
                              type="number"
                              value={mahlzeitForm.kalorien}
                              onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, kalorien: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="mahlzeit-protein">Protein (g)</Label>
                            <Input
                              id="mahlzeit-protein"
                              type="number"
                              value={mahlzeitForm.protein}
                              onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, protein: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="mahlzeit-carbs">Kohlenhydrate (g)</Label>
                            <Input
                              id="mahlzeit-carbs"
                              type="number"
                              value={mahlzeitForm.carbs}
                              onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, carbs: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="mahlzeit-fett">Fett (g)</Label>
                            <Input
                              id="mahlzeit-fett"
                              type="number"
                              value={mahlzeitForm.fett}
                              onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, fett: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setMahlzeitDialogOpen(false)}>
                          Abbrechen
                        </Button>
                        <Button onClick={handleCreateMahlzeit}>
                          Mahlzeit speichern
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-6 w-6 text-purple-600" />
                    Gewicht
                  </CardTitle>
                  <CardDescription>Erfasse deine Körperdaten</CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={gewichtDialogOpen} onOpenChange={setGewichtDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Gewicht erfassen
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Gewicht erfassen</DialogTitle>
                        <DialogDescription>Erfasse deine aktuellen Körperdaten</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="gewicht-datum">Datum</Label>
                          <Input
                            id="gewicht-datum"
                            type="date"
                            value={gewichtForm.datum}
                            onChange={(e) => setGewichtForm({ ...gewichtForm, datum: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gewicht-kg">Gewicht (kg)</Label>
                          <Input
                            id="gewicht-kg"
                            type="number"
                            step="0.1"
                            value={gewichtForm.gewicht_kg}
                            onChange={(e) => setGewichtForm({ ...gewichtForm, gewicht_kg: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gewicht-kfa">Körperfettanteil geschätzt (%)</Label>
                          <Input
                            id="gewicht-kfa"
                            type="number"
                            step="0.1"
                            value={gewichtForm.kfa_geschaetzt}
                            onChange={(e) => setGewichtForm({ ...gewichtForm, kfa_geschaetzt: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setGewichtDialogOpen(false)}>
                          Abbrechen
                        </Button>
                        <Button onClick={handleCreateGewicht}>
                          Gewicht speichern
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Dashboard UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-3">
              <Activity className="h-10 w-10 text-blue-600" />
              Fitness & Ernährungs-Tracker
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              {format(new Date(), 'PPPP', { locale: de })}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex gap-2">
            <Dialog open={workoutDialogOpen} onOpenChange={setWorkoutDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2">
                  <Dumbbell className="h-5 w-5" />
                  Workout
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Neues Workout erfassen</DialogTitle>
                  <DialogDescription>Erfasse die Details deiner Trainingseinheit</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="workout-datum">Datum</Label>
                    <Input
                      id="workout-datum"
                      type="date"
                      value={workoutForm.datum}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, datum: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workout-typ">Trainingstyp</Label>
                    <Select value={workoutForm.typ} onValueChange={(value) => setWorkoutForm({ ...workoutForm, typ: value as any })}>
                      <SelectTrigger id="workout-typ">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TRAININGSTYP_LABELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workout-dauer">Dauer (Minuten)</Label>
                    <Input
                      id="workout-dauer"
                      type="number"
                      value={workoutForm.dauer_minuten}
                      onChange={(e) => setWorkoutForm({ ...workoutForm, dauer_minuten: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workout-stimmung">Stimmung</Label>
                    <Select value={workoutForm.stimmung} onValueChange={(value) => setWorkoutForm({ ...workoutForm, stimmung: value as any })}>
                      <SelectTrigger id="workout-stimmung">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(STIMMUNG_LABELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setWorkoutDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button onClick={handleCreateWorkout}>
                    Workout speichern
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={mahlzeitDialogOpen} onOpenChange={setMahlzeitDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" variant="outline" className="gap-2">
                  <Utensils className="h-5 w-5" />
                  Mahlzeit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Neue Mahlzeit erfassen</DialogTitle>
                  <DialogDescription>Erfasse die Details deiner Mahlzeit</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                  <div className="space-y-2">
                    <Label htmlFor="mahlzeit-datum">Datum</Label>
                    <Input
                      id="mahlzeit-datum"
                      type="date"
                      value={mahlzeitForm.datum}
                      onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, datum: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mahlzeit-typ">Mahlzeitentyp</Label>
                    <Select value={mahlzeitForm.mahlzeit_typ} onValueChange={(value) => setMahlzeitForm({ ...mahlzeitForm, mahlzeit_typ: value as any })}>
                      <SelectTrigger id="mahlzeit-typ">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(MAHLZEIT_TYP_LABELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mahlzeit-beschreibung">Beschreibung</Label>
                    <Textarea
                      id="mahlzeit-beschreibung"
                      value={mahlzeitForm.beschreibung}
                      onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, beschreibung: e.target.value })}
                      placeholder="Was hast du gegessen?"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mahlzeit-kalorien">Kalorien (kcal)</Label>
                      <Input
                        id="mahlzeit-kalorien"
                        type="number"
                        value={mahlzeitForm.kalorien}
                        onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, kalorien: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mahlzeit-protein">Protein (g)</Label>
                      <Input
                        id="mahlzeit-protein"
                        type="number"
                        value={mahlzeitForm.protein}
                        onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, protein: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mahlzeit-carbs">Kohlenhydrate (g)</Label>
                      <Input
                        id="mahlzeit-carbs"
                        type="number"
                        value={mahlzeitForm.carbs}
                        onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, carbs: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mahlzeit-fett">Fett (g)</Label>
                      <Input
                        id="mahlzeit-fett"
                        type="number"
                        value={mahlzeitForm.fett}
                        onChange={(e) => setMahlzeitForm({ ...mahlzeitForm, fett: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setMahlzeitDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button onClick={handleCreateMahlzeit}>
                    Mahlzeit speichern
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Trainingstage diese Woche */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Trainingstage diese Woche</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thisWeekWorkouts.length}</div>
              {activeGoal && (
                <div className="mt-2">
                  <Progress
                    value={(thisWeekWorkouts.length / activeGoal.fields.trainingstage_pro_woche) * 100}
                    className="h-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Ziel: {activeGoal.fields.trainingstage_pro_woche} Tage
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Heutige Kalorien */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Heutige Kalorien</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayCalories.toLocaleString()} kcal</div>
              {activeGoal && (
                <div className="mt-2">
                  <Progress
                    value={(todayCalories / activeGoal.fields.taeglich_kalorien) * 100}
                    className="h-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Ziel: {activeGoal.fields.taeglich_kalorien.toLocaleString()} kcal
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Heutiges Protein */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Heutiges Protein</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayProtein}g</div>
              {activeGoal && (
                <div className="mt-2">
                  <Progress
                    value={(todayProtein / activeGoal.fields.taeglich_protein) * 100}
                    className="h-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Ziel: {activeGoal.fields.taeglich_protein}g
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Aktuelles Gewicht */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktuelles Gewicht</CardTitle>
              <Scale className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentWeight}kg</div>
              {weightChange !== 0 && (
                <div className="flex items-center gap-1 mt-2">
                  {weightChange > 0 ? (
                    <TrendingUp className="h-4 w-4 text-red-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-green-600" />
                  )}
                  <p className={`text-xs font-medium ${weightChange > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)}kg
                  </p>
                  <p className="text-xs text-muted-foreground">seit letzter Messung</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="gewicht" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="gewicht">Gewicht</TabsTrigger>
            <TabsTrigger value="kalorien">Kalorien</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="uebungen">Übungen</TabsTrigger>
          </TabsList>

          {/* Gewichtsverlauf */}
          <TabsContent value="gewicht" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gewichtsverlauf (letzte 14 Tage)</CardTitle>
                <CardDescription>Deine Körpergewicht-Entwicklung im Zeitverlauf</CardDescription>
              </CardHeader>
              <CardContent>
                {gewichtChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={gewichtChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="datum" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="gewicht" stroke="#8884d8" strokeWidth={2} name="Gewicht (kg)" />
                      <Line type="monotone" dataKey="kfa" stroke="#82ca9d" strokeWidth={2} name="KFA (%)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    Keine Gewichtsdaten vorhanden
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Kalorien & Protein */}
          <TabsContent value="kalorien" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Kalorien & Protein (letzte 7 Tage)</CardTitle>
                <CardDescription>Deine Ernährung im Vergleich zu deinen Zielen</CardDescription>
              </CardHeader>
              <CardContent>
                {kalorienChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={kalorienChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="datum" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="kalorien" fill="#8884d8" name="Kalorien (kcal)" />
                      <Bar dataKey="protein" fill="#82ca9d" name="Protein (g)" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    Keine Ernährungsdaten vorhanden
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trainingstyp Verteilung */}
          <TabsContent value="training" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Trainingstyp Verteilung</CardTitle>
                  <CardDescription>Deine Trainings nach Typ</CardDescription>
                </CardHeader>
                <CardContent>
                  {trainingsTypVerteilung.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={trainingsTypVerteilung}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => entry.name}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {trainingsTypVerteilung.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      Keine Trainingsdaten vorhanden
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trainings-Stats</CardTitle>
                  <CardDescription>Letzte 7 Tage</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Gesamt Workouts</span>
                    <Badge variant="secondary">{last7DaysWorkouts.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Ø Dauer</span>
                    <Badge variant="secondary">{avgWorkoutDuration} min</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Gesamt Trainingszeit</span>
                    <Badge variant="secondary">
                      {last7DaysWorkouts.reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0)} min
                    </Badge>
                  </div>
                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium mb-2">Letzte Workouts</h4>
                    <div className="space-y-2">
                      {last7DaysWorkouts.slice(0, 5).map((workout) => (
                        <div key={workout.record_id} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {format(parseISO(workout.fields.datum), 'dd.MM', { locale: de })}
                          </span>
                          <Badge variant="outline">{TRAININGSTYP_LABELS[workout.fields.typ]}</Badge>
                          <span className="text-muted-foreground">{workout.fields.dauer_minuten} min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Top Übungen */}
          <TabsContent value="uebungen" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Muskelgruppen Verteilung</CardTitle>
                  <CardDescription>Übungen nach Muskelgruppe</CardDescription>
                </CardHeader>
                <CardContent>
                  {muskelgruppenVerteilung.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={muskelgruppenVerteilung}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={(entry) => entry.name}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {muskelgruppenVerteilung.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      Keine Übungen vorhanden
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top 5 Übungen</CardTitle>
                  <CardDescription>Nach Anzahl der Sätze</CardDescription>
                </CardHeader>
                <CardContent>
                  {topExercises.length > 0 ? (
                    <div className="space-y-4">
                      {topExercises.map((exercise, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">{exercise.name}</span>
                            <Badge variant="secondary">{exercise.count} Sätze</Badge>
                          </div>
                          <Progress value={(exercise.count / topExercises[0].count) * 100} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            Gesamt-Volumen: {exercise.totalVolume.toLocaleString()} kg
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      Keine Workout-Logs vorhanden
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Schnellübersicht */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Heutige Workouts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                Heutige Workouts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayWorkouts.length > 0 ? (
                <div className="space-y-2">
                  {todayWorkouts.map((workout) => (
                    <div key={workout.record_id} className="flex items-center justify-between p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                      <div>
                        <p className="font-medium">{TRAININGSTYP_LABELS[workout.fields.typ]}</p>
                        <p className="text-sm text-muted-foreground">{workout.fields.dauer_minuten} min</p>
                      </div>
                      <Badge>{STIMMUNG_LABELS[workout.fields.stimmung]}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Noch kein Workout heute</p>
              )}
            </CardContent>
          </Card>

          {/* Heutige Mahlzeiten */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5" />
                Heutige Mahlzeiten
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayMeals.length > 0 ? (
                <div className="space-y-2">
                  {todayMeals.map((meal) => (
                    <div key={meal.record_id} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{MAHLZEIT_TYP_LABELS[meal.fields.mahlzeit_typ]}</p>
                        <Badge variant="outline">{meal.fields.kalorien} kcal</Badge>
                      </div>
                      {meal.fields.beschreibung && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                          {meal.fields.beschreibung}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Noch keine Mahlzeit heute</p>
              )}
            </CardContent>
          </Card>

          {/* Aktives Ziel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Aktives Ziel
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeGoal ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Kalorien/Tag</span>
                    <Badge variant="secondary">{activeGoal.fields.taeglich_kalorien} kcal</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Protein/Tag</span>
                    <Badge variant="secondary">{activeGoal.fields.taeglich_protein}g</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Trainings/Woche</span>
                    <Badge variant="secondary">{activeGoal.fields.trainingstage_pro_woche}x</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Schlaf/Nacht</span>
                    <Badge variant="secondary">{activeGoal.fields.schlaf_ziel_stunden}h</Badge>
                  </div>
                  {activeGoal.fields.notizen && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">{activeGoal.fields.notizen}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Kein aktives Ziel gesetzt</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
