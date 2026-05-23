import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ANTANANARIVO_CENTER } from "@/services/seed";
import { classifyIncident } from "@/services/classifier";
import { TYPE_LABEL, SEVERITY_LABEL } from "@/lib/incidents";

interface Props {
  onSubmit: (data: {
    title: string;
    description: string;
    lat: number;
    lng: number;
    address?: string;
    imageDataUrl?: string;
  }) => void;
  submitting?: boolean;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export function IncidentForm({ onSubmit, submitting }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState<string>(String(ANTANANARIVO_CENTER[0]));
  const [lng, setLng] = useState<string>(String(ANTANANARIVO_CENTER[1]));
  const [address, setAddress] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [locating, setLocating] = useState(false);

  const preview = title || description ? classifyIncident(title, description) : null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Image trop lourde (max 4 Mo)");
      return;
    }
    try {
      const url = await fileToDataUrl(f);
      setImageDataUrl(url);
    } catch {
      toast.error("Impossible de lire l'image");
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Géolocalisation non supportée par ce navigateur");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setLocating(false);
        toast.success("Position récupérée");
      },
      () => {
        setLocating(false);
        toast.error("Impossible d'obtenir votre position");
      },
      { timeout: 8000 },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error("Titre et description requis");
      return;
    }
    const latN = Number(lat);
    const lngN = Number(lng);
    if (!Number.isFinite(latN) || !Number.isFinite(lngN)) {
      toast.error("Coordonnées invalides");
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      lat: latN,
      lng: lngN,
      address: address.trim() || undefined,
      imageDataUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Titre de l'incident *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Inondation sur l'avenue de l'Indépendance"
          maxLength={120}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="desc">Description détaillée *</Label>
        <Textarea
          id="desc"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Décrivez ce qui se passe, l'ampleur, les blessés éventuels..."
          maxLength={1000}
          required
        />
      </div>

      {preview && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
          <span className="font-semibold text-primary">Classification automatique : </span>
          <span>Type <strong>{TYPE_LABEL[preview.type]}</strong></span>
          <span className="mx-2 text-muted-foreground">•</span>
          <span>Gravité <strong>{SEVERITY_LABEL[preview.severity]}</strong></span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lat">Latitude</Label>
          <Input id="lat" value={lat} onChange={(e) => setLat(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lng">Longitude</Label>
          <Input id="lng" value={lng} onChange={(e) => setLng(e.target.value)} />
        </div>
      </div>

      <Button type="button" variant="outline" onClick={useMyLocation} disabled={locating}>
        {locating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
        Utiliser ma position
      </Button>

      <div className="space-y-2">
        <Label htmlFor="addr">Quartier / adresse (optionnel)</Label>
        <Input
          id="addr"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Ex: Analakely, Antananarivo"
          maxLength={200}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="img">Photo (optionnel, max 4 Mo)</Label>
        <div className="flex items-center gap-3">
          <label
            htmlFor="img"
            className="inline-flex cursor-pointer items-center rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent"
          >
            <Upload className="mr-2 h-4 w-4" />
            Choisir un fichier
          </label>
          <input
            id="img"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          {imageDataUrl && (
            <img
              src={imageDataUrl}
              alt="Aperçu"
              className="h-14 w-14 rounded-md object-cover ring-1 ring-border"
            />
          )}
        </div>
      </div>

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Signaler l'incident
      </Button>
    </form>
  );
}
