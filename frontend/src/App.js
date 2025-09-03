import React, { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";
import { Calendar, Users, Activity, MessageSquare, BarChart3, Plus, Edit, Trash2, Clock, MapPin, CalendarDays, UserCheck, Medal, Trophy, TrendingUp, Send, Upload, FileText, Image, Download, X, AlertCircle, CheckCircle, Timer, Ruler, Weight, Zap } from "lucide-react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { Calendar as CalendarComponent } from "./components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Textarea } from "./components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Label } from "./components/ui/label";
import { useToast } from "./hooks/use-toast";
import { Toaster } from "./components/ui/toaster";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [players, setPlayers] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { toast } = useToast();

  // Fetch data functions
  const fetchPlayers = async () => {
    try {
      const response = await axios.get(`${API}/players`);
      setPlayers(response.data);
    } catch (error) {
      console.error("Errore nel caricamento giocatori:", error);
    }
  };

  const fetchTrainings = async () => {
    try {
      const response = await axios.get(`${API}/trainings`);
      setTrainings(response.data);
    } catch (error) {
      console.error("Errore nel caricamento allenamenti:", error);
    }
  };

  const fetchExercises = async () => {
    try {
      const response = await axios.get(`${API}/exercises`);
      setExercises(response.data);
    } catch (error) {
      console.error("Errore nel caricamento esercizi:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error("Errore nel caricamento messaggi:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats/overview`);
      setStats(response.data);
    } catch (error) {
      console.error("Errore nel caricamento statistiche:", error);
    }
  };

  useEffect(() => {
    fetchPlayers();
    fetchTrainings();
    fetchExercises();
    fetchMessages();
    fetchStats();
  }, []);

  // Player Management Component
  const PlayerManagement = () => {
    const [newPlayer, setNewPlayer] = useState({
      name: "",
      surname: "",
      birth_date: "",
      position: "",
      jersey_number: "",
      parent_email: "",
      parent_phone: "",
      notes: "",
      status: "Buono stato",
      height_cm: "",
      weight_kg: "",
      jump_cm: "",
      sprint_10m_seconds: ""
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleCreatePlayer = async (e) => {
      e.preventDefault();
      try {
        const playerData = {
          ...newPlayer,
          jersey_number: newPlayer.jersey_number ? parseInt(newPlayer.jersey_number) : null,
          height_cm: newPlayer.height_cm ? parseFloat(newPlayer.height_cm) : null,
          weight_kg: newPlayer.weight_kg ? parseFloat(newPlayer.weight_kg) : null,
          jump_cm: newPlayer.jump_cm ? parseFloat(newPlayer.jump_cm) : null,
          sprint_10m_seconds: newPlayer.sprint_10m_seconds ? parseFloat(newPlayer.sprint_10m_seconds) : null
        };
        
        await axios.post(`${API}/players`, playerData);
        toast({
          title: "Successo",
          description: "Giocatore aggiunto con successo!",
        });
        setNewPlayer({
          name: "",
          surname: "",
          birth_date: "",
          position: "",
          jersey_number: "",
          parent_email: "",
          parent_phone: "",
          notes: "",
          status: "Buono stato",
          height_cm: "",
          weight_kg: "",
          jump_cm: "",
          sprint_10m_seconds: ""
        });
        setIsDialogOpen(false);
        fetchPlayers();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nell'aggiunta del giocatore",
          variant: "destructive",
        });
      }
    };

    const handleDeletePlayer = async (playerId) => {
      try {
        await axios.delete(`${API}/players/${playerId}`);
        toast({
          title: "Successo",
          description: "Giocatore eliminato con successo!",
        });
        fetchPlayers();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nell'eliminazione del giocatore",
          variant: "destructive",
        });
      }
    };

    const getStatusIcon = (status) => {
      switch (status) {
        case "Buono stato":
          return <CheckCircle className="w-4 h-4 text-green-600" />;
        case "Infortunato":
          return <AlertCircle className="w-4 h-4 text-red-600" />;
        case "Recupero":
          return <Timer className="w-4 h-4 text-yellow-600" />;
        case "Stato mediocre":
          return <AlertCircle className="w-4 h-4 text-orange-600" />;
        case "Fuori forma":
          return <AlertCircle className="w-4 h-4 text-red-500" />;
        default:
          return <CheckCircle className="w-4 h-4 text-gray-500" />;
      }
    };

    const getStatusColor = (status) => {
      switch (status) {
        case "Buono stato":
          return "bg-green-100 text-green-800 border-green-200";
        case "Infortunato":
          return "bg-red-100 text-red-800 border-red-200";
        case "Recupero":
          return "bg-yellow-100 text-yellow-800 border-yellow-200";
        case "Stato mediocre":
          return "bg-orange-100 text-orange-800 border-orange-200";
        case "Fuori forma":
          return "bg-red-50 text-red-700 border-red-200";
        default:
          return "bg-gray-100 text-gray-800 border-gray-200";
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-blue-900">Gestione Giocatori</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Aggiungi Giocatore
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nuovo Giocatore</DialogTitle>
                <DialogDescription>Inserisci i dati del nuovo giocatore</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreatePlayer} className="space-y-6">
                {/* Dati Personali */}
                <div className="border rounded-lg p-4 bg-blue-50">
                  <h3 className="font-semibold text-blue-900 mb-4">Dati Personali</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Nome</Label>
                      <Input
                        id="name"
                        value={newPlayer.name}
                        onChange={(e) => setNewPlayer({...newPlayer, name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="surname">Cognome</Label>
                      <Input
                        id="surname"
                        value={newPlayer.surname}
                        onChange={(e) => setNewPlayer({...newPlayer, surname: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <Label htmlFor="birth_date">Data di nascita</Label>
                      <Input
                        id="birth_date"
                        type="date"
                        value={newPlayer.birth_date}
                        onChange={(e) => setNewPlayer({...newPlayer, birth_date: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="jersey_number">Numero Maglia</Label>
                      <Input
                        id="jersey_number"
                        type="number"
                        value={newPlayer.jersey_number}
                        onChange={(e) => setNewPlayer({...newPlayer, jersey_number: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Ruolo e Stato */}
                <div className="border rounded-lg p-4 bg-green-50">
                  <h3 className="font-semibold text-green-900 mb-4">Ruolo e Stato</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="position">Ruolo</Label>
                      <Select onValueChange={(value) => setNewPlayer({...newPlayer, position: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona ruolo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Portiere">Portiere</SelectItem>
                          <SelectItem value="Difensore">Difensore</SelectItem>
                          <SelectItem value="Centrocampista">Centrocampista</SelectItem>
                          <SelectItem value="Attaccante">Attaccante</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="status">Stato Fisico</Label>
                      <Select onValueChange={(value) => setNewPlayer({...newPlayer, status: value})} defaultValue="Buono stato">
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona stato" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Buono stato">Buono stato</SelectItem>
                          <SelectItem value="Stato mediocre">Stato mediocre</SelectItem>
                          <SelectItem value="Fuori forma">Fuori forma</SelectItem>
                          <SelectItem value="Recupero">Recupero</SelectItem>
                          <SelectItem value="Infortunato">Infortunato</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Valori Fisici */}
                <div className="border rounded-lg p-4 bg-purple-50">
                  <h3 className="font-semibold text-purple-900 mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Valori Fisici
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="height_cm" className="flex items-center gap-2">
                        <Ruler className="w-4 h-4" />
                        Altezza (cm)
                      </Label>
                      <Input
                        id="height_cm"
                        type="number"
                        step="0.1"
                        placeholder="es. 175.5"
                        value={newPlayer.height_cm}
                        onChange={(e) => setNewPlayer({...newPlayer, height_cm: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="weight_kg" className="flex items-center gap-2">
                        <Weight className="w-4 h-4" />
                        Peso (kg)
                      </Label>
                      <Input
                        id="weight_kg"
                        type="number"
                        step="0.1"
                        placeholder="es. 65.5"
                        value={newPlayer.weight_kg}
                        onChange={(e) => setNewPlayer({...newPlayer, weight_kg: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <Label htmlFor="jump_cm">Salto (cm)</Label>
                      <Input
                        id="jump_cm"
                        type="number"
                        step="0.1"
                        placeholder="es. 45.0"
                        value={newPlayer.jump_cm}
                        onChange={(e) => setNewPlayer({...newPlayer, jump_cm: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="sprint_10m_seconds">Tempo 10m (sec)</Label>
                      <Input
                        id="sprint_10m_seconds"
                        type="number"
                        step="0.01"
                        placeholder="es. 1.65"
                        value={newPlayer.sprint_10m_seconds}
                        onChange={(e) => setNewPlayer({...newPlayer, sprint_10m_seconds: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Contatti */}
                <div className="border rounded-lg p-4 bg-orange-50">
                  <h3 className="font-semibold text-orange-900 mb-4">Contatti Genitore</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="parent_email">Email Genitore</Label>
                      <Input
                        id="parent_email"
                        type="email"
                        value={newPlayer.parent_email}
                        onChange={(e) => setNewPlayer({...newPlayer, parent_email: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="parent_phone">Telefono Genitore</Label>
                      <Input
                        id="parent_phone"
                        value={newPlayer.parent_phone}
                        onChange={(e) => setNewPlayer({...newPlayer, parent_phone: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label htmlFor="notes">Note</Label>
                    <Textarea
                      id="notes"
                      value={newPlayer.notes}
                      onChange={(e) => setNewPlayer({...newPlayer, notes: e.target.value})}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Aggiungi Giocatore</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {players.map((player) => (
            <Card key={player.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-blue-900">
                      {player.name} {player.surname}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      {player.position} {player.jersey_number && `#${player.jersey_number}`}
                    </CardDescription>
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium mt-2 ${getStatusColor(player.status)}`}>
                      {getStatusIcon(player.status)}
                      {player.status}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => handleDeletePlayer(player.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <p><strong>Nato:</strong> {player.birth_date}</p>
                    {player.parent_email && <p><strong>Email:</strong> {player.parent_email}</p>}
                    {player.parent_phone && <p><strong>Tel:</strong> {player.parent_phone}</p>}
                  </div>
                  
                  {/* Physical Stats */}
                  {(player.height_cm || player.weight_kg || player.jump_cm || player.sprint_10m_seconds) && (
                    <div className="border-t pt-3">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <Zap className="w-4 h-4" />
                        Valori Fisici
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {player.height_cm && (
                          <div className="flex items-center gap-1">
                            <Ruler className="w-3 h-3 text-gray-500" />
                            <span>{player.height_cm} cm</span>
                          </div>
                        )}
                        {player.weight_kg && (
                          <div className="flex items-center gap-1">
                            <Weight className="w-3 h-3 text-gray-500" />
                            <span>{player.weight_kg} kg</span>
                          </div>
                        )}
                        {player.jump_cm && (
                          <div className="flex items-center gap-1">
                            <span className="text-gray-500">↗</span>
                            <span>{player.jump_cm} cm</span>
                          </div>
                        )}
                        {player.sprint_10m_seconds && (
                          <div className="flex items-center gap-1">
                            <Timer className="w-3 h-3 text-gray-500" />
                            <span>{player.sprint_10m_seconds}s</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Training Management Component
  const TrainingManagement = () => {
    const [newTraining, setNewTraining] = useState({
      title: "",
      date: "",
      time: "",
      duration_minutes: "",
      location: "",
      exercises: [],
      notes: ""
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleCreateTraining = async (e) => {
      e.preventDefault();
      try {
        await axios.post(`${API}/trainings`, {
          ...newTraining,
          duration_minutes: parseInt(newTraining.duration_minutes)
        });
        toast({
          title: "Successo",
          description: "Allenamento creato con successo!",
        });
        setNewTraining({
          title: "",
          date: "",
          time: "",
          duration_minutes: "",
          location: "",
          exercises: [],
          notes: ""
        });
        setIsDialogOpen(false);
        fetchTrainings();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nella creazione dell'allenamento",
          variant: "destructive",
        });
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-blue-900">Calendario Allenamenti</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Nuovo Allenamento
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuovo Allenamento</DialogTitle>
                <DialogDescription>Pianifica un nuovo allenamento</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateTraining} className="space-y-4">
                <div>
                  <Label htmlFor="title">Titolo</Label>
                  <Input
                    id="title"
                    value={newTraining.title}
                    onChange={(e) => setNewTraining({...newTraining, title: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Data</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newTraining.date}
                      onChange={(e) => setNewTraining({...newTraining, date: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Ora</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newTraining.time}
                      onChange={(e) => setNewTraining({...newTraining, time: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Durata (min)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={newTraining.duration_minutes}
                      onChange={(e) => setNewTraining({...newTraining, duration_minutes: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Luogo</Label>
                    <Input
                      id="location"
                      value={newTraining.location}
                      onChange={(e) => setNewTraining({...newTraining, location: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">Note</Label>
                  <Textarea
                    id="notes"
                    value={newTraining.notes}
                    onChange={(e) => setNewTraining({...newTraining, notes: e.target.value})}
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Crea Allenamento</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="grid gap-4">
              {trainings.map((training) => (
                <Card key={training.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-blue-900">{training.title}</CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-2">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            {training.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {training.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {training.location}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge variant={training.status === 'Completato' ? 'default' : 'secondary'}>
                        {training.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Durata: {training.duration_minutes} minuti
                    </p>
                    {training.notes && (
                      <p className="text-sm text-gray-700 mt-2">{training.notes}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Calendario</CardTitle>
              </CardHeader>
              <CardContent>
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // Exercise Management Component
  const ExerciseManagement = () => {
    const [newExercise, setNewExercise] = useState({
      name: "",
      description: "",
      duration_minutes: "",
      equipment_needed: "",
      difficulty_level: 1
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const handleCreateExercise = async (e) => {
      e.preventDefault();
      try {
        const response = await axios.post(`${API}/exercises`, {
          ...newExercise,
          duration_minutes: parseInt(newExercise.duration_minutes)
        });
        
        // If there's a selected file, upload it
        if (selectedFile) {
          await handleFileUpload(response.data.id, selectedFile);
        }
        
        toast({
          title: "Successo",
          description: "Esercizio aggiunto con successo!",
        });
        setNewExercise({
          name: "",
          description: "",
          duration_minutes: "",
          equipment_needed: "",
          difficulty_level: 1
        });
        setSelectedFile(null);
        setIsDialogOpen(false);
        fetchExercises();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nell'aggiunta dell'esercizio",
          variant: "destructive",
        });
      }
    };

    const handleFileUpload = async (exerciseId, file) => {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        setUploadingFile(exerciseId);
        await axios.post(`${API}/exercises/${exerciseId}/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        toast({
          title: "Successo",
          description: "File caricato con successo!",
        });
        fetchExercises();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nel caricamento del file",
          variant: "destructive",
        });
      } finally {
        setUploadingFile(null);
      }
    };

    const handleFileSelect = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
          toast({
            title: "Errore",
            description: "Tipo di file non supportato. Sono consentiti solo JPEG, PNG, GIF e PDF",
            variant: "destructive",
          });
          return;
        }
        
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "Errore",
            description: "Il file è troppo grande. Dimensione massima: 10MB",
            variant: "destructive",
          });
          return;
        }
        
        setSelectedFile(file);
      }
    };

    const handleDownloadFile = async (exerciseId, fileName) => {
      try {
        const response = await axios.get(`${API}/exercises/${exerciseId}/file`, {
          responseType: 'blob',
        });
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nel download del file",
          variant: "destructive",
        });
      }
    };

    const handleDeleteFile = async (exerciseId) => {
      try {
        await axios.delete(`${API}/exercises/${exerciseId}/file`);
        toast({
          title: "Successo",
          description: "File eliminato con successo!",
        });
        fetchExercises();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nell'eliminazione del file",
          variant: "destructive",
        });
      }
    };

    const getFileIcon = (fileType) => {
      if (fileType?.startsWith('image/')) {
        return <Image className="w-4 h-4" />;
      } else if (fileType === 'application/pdf') {
        return <FileText className="w-4 h-4" />;
      }
      return <FileText className="w-4 h-4" />;
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-blue-900">Gestione Esercizi</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Nuovo Esercizio
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Nuovo Esercizio</DialogTitle>
                <DialogDescription>Crea un nuovo esercizio per gli allenamenti</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateExercise} className="space-y-4">
                <div>
                  <Label htmlFor="exercise_name">Nome Esercizio</Label>
                  <Input
                    id="exercise_name"
                    value={newExercise.name}
                    onChange={(e) => setNewExercise({...newExercise, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrizione</Label>
                  <Textarea
                    id="description"
                    value={newExercise.description}
                    onChange={(e) => setNewExercise({...newExercise, description: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Durata (min)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={newExercise.duration_minutes}
                      onChange={(e) => setNewExercise({...newExercise, duration_minutes: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="difficulty">Difficoltà (1-5)</Label>
                    <Input
                      id="difficulty"
                      type="number"
                      min="1"
                      max="5"
                      value={newExercise.difficulty_level}
                      onChange={(e) => setNewExercise({...newExercise, difficulty_level: parseInt(e.target.value)})}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="equipment">Attrezzatura Necessaria</Label>
                  <Input
                    id="equipment"
                    value={newExercise.equipment_needed}
                    onChange={(e) => setNewExercise({...newExercise, equipment_needed: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="file_upload">File Allegato (PDF o Immagine)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      id="file_upload"
                      accept=".pdf,.jpg,.jpeg,.png,.gif"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <label
                      htmlFor="file_upload"
                      className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                      <div className="text-center">
                        <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          {selectedFile ? selectedFile.name : "Clicca per caricare un file"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          PDF, JPEG, PNG, GIF (max 10MB)
                        </p>
                      </div>
                    </label>
                    {selectedFile && (
                      <div className="mt-2 flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm text-gray-700">{selectedFile.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFile(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Aggiungi Esercizio
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exercises.map((exercise) => (
            <Card key={exercise.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-blue-900">{exercise.name}</CardTitle>
                  <div className="flex gap-2">
                    <Badge variant="outline">
                      {exercise.duration_minutes}min
                    </Badge>
                    <Badge variant="outline">
                      Diff. {exercise.difficulty_level}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 mb-2">{exercise.description}</p>
                {exercise.equipment_needed && (
                  <p className="text-sm text-gray-600 mb-3">
                    <strong>Attrezzatura:</strong> {exercise.equipment_needed}
                  </p>
                )}
                
                {/* File section */}
                <div className="border-t pt-3 mt-3">
                  {exercise.file_name ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <div className="flex items-center gap-2">
                          {getFileIcon(exercise.file_type)}
                          <span className="text-sm font-medium">{exercise.file_name}</span>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadFile(exercise.id, exercise.file_name)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteFile(exercise.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <input
                        type="file"
                        id={`file_${exercise.id}`}
                        accept=".pdf,.jpg,.jpeg,.png,.gif"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) handleFileUpload(exercise.id, file);
                        }}
                        className="hidden"
                      />
                      <label
                        htmlFor={`file_${exercise.id}`}
                        className="flex items-center justify-center gap-2 w-full p-2 border border-dashed border-gray-300 rounded cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        {uploadingFile === exercise.id ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm">Caricamento...</span>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Carica file</span>
                          </>
                        )}
                      </label>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Messages Component
  const MessagesComponent = () => {
    const [newMessage, setNewMessage] = useState({
      title: "",
      content: "",
      recipients: []
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleSendMessage = async (e) => {
      e.preventDefault();
      try {
        await axios.post(`${API}/messages`, newMessage);
        toast({
          title: "Successo",
          description: "Messaggio inviato con successo!",
        });
        setNewMessage({
          title: "",
          content: "",
          recipients: []
        });
        setIsDialogOpen(false);
        fetchMessages();
      } catch (error) {
        toast({
          title: "Errore",
          description: "Errore nell'invio del messaggio",
          variant: "destructive",
        });
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-blue-900">Messaggi ai Genitori</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Send className="w-4 h-4 mr-2" />
                Invia Messaggio
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuovo Messaggio</DialogTitle>
                <DialogDescription>Invia un messaggio ai genitori dei giocatori</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSendMessage} className="space-y-4">
                <div>
                  <Label htmlFor="message_title">Oggetto</Label>
                  <Input
                    id="message_title"
                    value={newMessage.title}
                    onChange={(e) => setNewMessage({...newMessage, title: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="message_content">Messaggio</Label>
                  <Textarea
                    id="message_content"
                    rows={4}
                    value={newMessage.content}
                    onChange={(e) => setNewMessage({...newMessage, content: e.target.value})}
                    required
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Invia</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {messages.map((message) => (
            <Card key={message.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-blue-900">{message.title}</CardTitle>
                  <Badge variant="outline">
                    {new Date(message.sent_at).toLocaleDateString()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{message.content}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Da: {message.sender} • Destinatari: {message.recipients.length > 0 ? message.recipients.length : 'Tutti'}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Statistics Component
  const StatisticsComponent = () => {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-blue-900">Statistiche</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Giocatori Totali
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{stats.total_players || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Allenamenti
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stats.total_trainings || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Esercizi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{stats.total_exercises || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Presenze %
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">{stats.overall_attendance_rate || 0}%</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-blue-900 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Top Giocatori per Presenze
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {players.slice(0, 5).map((player, index) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <span className="font-medium">{player.name} {player.surname}</span>
                    </div>
                    <Badge variant="secondary">95%</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-blue-900 flex items-center gap-2">
                <Medal className="w-5 h-5" />
                Allenamenti Recenti
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {trainings.slice(0, 5).map((training) => (
                  <div key={training.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{training.title}</p>
                      <p className="text-sm text-gray-600">{training.date}</p>
                    </div>
                    <Badge variant={training.status === 'Completato' ? 'default' : 'secondary'}>
                      {training.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Dashboard Component
  const Dashboard = () => {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-2">Gestione Squadra Calcio Giovanile</h1>
          <p className="text-lg text-blue-700">Sistema completo per la gestione degli allenamenti</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab("players")}>
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-700 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Giocatori
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{stats.total_players || 0}</div>
              <p className="text-sm text-blue-600">Gestisci la rosa</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab("trainings")}>
            <CardHeader className="pb-2">
              <CardTitle className="text-green-700 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Allenamenti
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stats.total_trainings || 0}</div>
              <p className="text-sm text-green-600">Pianifica sessioni</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab("exercises")}>
            <CardHeader className="pb-2">
              <CardTitle className="text-purple-700 flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Esercizi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{stats.total_exercises || 0}</div>
              <p className="text-sm text-purple-600">Libreria esercizi</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab("messages")}>
            <CardHeader className="pb-2">
              <CardTitle className="text-orange-700 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Messaggi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">{messages.length}</div>
              <p className="text-sm text-orange-600">Comunica con i genitori</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100">
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mx-auto mb-8 bg-white/70 backdrop-blur-sm shadow-lg">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="players" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />
              Giocatori
            </TabsTrigger>
            <TabsTrigger value="trainings" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Calendar className="w-4 h-4 mr-2" />
              Allenamenti
            </TabsTrigger>
            <TabsTrigger value="exercises" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Activity className="w-4 h-4 mr-2" />
              Esercizi
            </TabsTrigger>
            <TabsTrigger value="messages" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <MessageSquare className="w-4 h-4 mr-2" />
              Messaggi
            </TabsTrigger>
            <TabsTrigger value="statistics" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <TrendingUp className="w-4 h-4 mr-2" />
              Statistiche
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-0">
            <Dashboard />
          </TabsContent>

          <TabsContent value="players" className="mt-0">
            <PlayerManagement />
          </TabsContent>

          <TabsContent value="trainings" className="mt-0">
            <TrainingManagement />
          </TabsContent>

          <TabsContent value="exercises" className="mt-0">
            <ExerciseManagement />
          </TabsContent>

          <TabsContent value="messages" className="mt-0">
            <MessagesComponent />
          </TabsContent>

          <TabsContent value="statistics" className="mt-0">
            <StatisticsComponent />
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </div>
  );
}

export default App;