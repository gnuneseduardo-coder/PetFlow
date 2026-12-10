import { useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export type DemoFormKind = "appointment" | "register" | "service";
const titles = {
  appointment: "Novo agendamento",
  register: "Cadastrar tutor e pet",
  service: "Registrar atendimento",
};
export function DemoForm({ kind, onClose }: { kind: DemoFormKind | null; onClose: () => void }) {
  const [success, setSuccess] = useState(false);
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) {
          setSuccess(false);
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{kind ? titles[kind] : ""}</DialogTitle>
          <DialogDescription>
            Formulário demonstrativo. Use apenas informações fictícias.
          </DialogDescription>
        </DialogHeader>
        {success ? (
          <div className="form-success">
            <CheckCircle2 size={44} className="text-primary" />
            <h3 className="text-lg font-semibold">Tudo certo nesta demonstração!</h3>
            <p className="text-sm text-muted-foreground">
              Nenhuma informação foi salva ou enviada.
            </p>
            <Button
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
            >
              Voltar ao Dashboard
            </Button>
          </div>
        ) : (
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              setSuccess(true);
            }}
          >
            <div className="form-note">
              Este é um protótipo visual: nada será salvo. Não informe dados pessoais reais.
            </div>
            <label>
              Nome fictício do pet
              <input required name="pet" placeholder="Ex.: Pipoca" autoComplete="off" />
            </label>
            {kind !== "service" && (
              <label>
                Nome fictício do tutor
                <input
                  required
                  name="tutor"
                  placeholder="Ex.: Tutor de exemplo"
                  autoComplete="off"
                />
              </label>
            )}
            {kind === "register" ? (
              <>
                <label>
                  Espécie
                  <select defaultValue="Cachorro">
                    <option>Cachorro</option>
                    <option>Gato</option>
                  </select>
                </label>
                <label>
                  Raça fictícia
                  <input placeholder="Ex.: Shih-tzu" />
                </label>
              </>
            ) : (
              <>
                <label>
                  Serviço
                  <select>
                    <option>Banho e tosa</option>
                    <option>Banho</option>
                    <option>Tosa higiênica</option>
                    <option>Hidratação</option>
                  </select>
                </label>
                {kind === "appointment" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      Data
                      <input type="date" required defaultValue="2026-12-10" />
                    </label>
                    <label>
                      Horário
                      <input type="time" required defaultValue="14:00" />
                    </label>
                  </div>
                ) : (
                  <label>
                    Status
                    <select>
                      <option>Agendado</option>
                      <option>Recebido</option>
                      <option>Em atendimento</option>
                      <option>Pronto</option>
                      <option>Entregue</option>
                    </select>
                  </label>
                )}
              </>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit">
                <Plus />
                Concluir demonstração
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
