"use client";

import {
  ArrowLeft, ArrowRight, BookOpen, Calculator, Check, ChevronRight, CircleHelp, Clock3, Delete, LoaderCircle,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { MathContent } from "@/components/math-content";
import { GraphPlot } from "@/components/graph-plot";
import { MathEditor, type MathEditorHandle } from "@/components/math-editor";
import type { ExerciseSolution } from "@/types/exercise";

type RecentSolution = { id: string; subject: string; title: string; createdAt: string; solution: ExerciseSolution };
type KeypadCategory = "basic" | "algebra" | "functions" | "calculus" | "statistics" | "matrices" | "symbols";
type KeypadKey = { label: string; value: string };
const KEYPAD_CATEGORIES: { id: KeypadCategory; label: string; description: string }[] = [
  { id: "basic", label: "Básico", description: "Operaciones esenciales" },
  { id: "algebra", label: "Álgebra", description: "Variables, potencias y ecuaciones" },
  { id: "functions", label: "Funciones", description: "Trigonometría, logaritmos y más" },
  { id: "calculus", label: "Cálculo", description: "Derivadas, integrales y límites" },
  { id: "statistics", label: "Estadística", description: "Sumatorias, promedios y dispersión" },
  { id: "matrices", label: "Matrices", description: "Matrices, determinantes y vectores" },
  { id: "symbols", label: "Símbolos", description: "Constantes y notación matemática" },
];
const KEYPAD_KEYS: Record<KeypadCategory, KeypadKey[]> = {
  basic: [
    { label: "7", value: "7" }, { label: "8", value: "8" }, { label: "9", value: "9" }, { label: "÷", value: "\\div" },
    { label: "4", value: "4" }, { label: "5", value: "5" }, { label: "6", value: "6" }, { label: "×", value: "\\times" },
    { label: "1", value: "1" }, { label: "2", value: "2" }, { label: "3", value: "3" }, { label: "−", value: "-" },
    { label: "0", value: "0" }, { label: ".", value: "." }, { label: "=", value: "=" }, { label: "+", value: "+" },
    { label: "(", value: "(" }, { label: ")", value: ")" }, { label: "%", value: "\\%" }, { label: "±", value: "\\pm" },
    { label: "x²", value: "^{2}" }, { label: "xⁿ", value: "^{\\placeholder{}}" }, { label: "√", value: "\\sqrt{\\placeholder{}}" }, { label: "a/b", value: "\\frac{\\placeholder{}}{\\placeholder{}}" },
    { label: "1/x", value: "\\frac{1}{\\placeholder{}}" }, { label: "n!", value: "!" }, { label: "π", value: "\\pi" }, { label: "e", value: "e" },
    { label: "x³", value: "^{3}" }, { label: "∛", value: "\\sqrt[3]{\\placeholder{}}" }, { label: "10ˣ", value: "10^{\\placeholder{}}" }, { label: "mod", value: "\\bmod" },
    { label: "×10ⁿ", value: "\\times 10^{\\placeholder{}}" }, { label: "x⁻¹", value: "^{-1}" }, { label: ",", value: ", " }, { label: ":", value: ":" },
  ],
  algebra: [
    { label: "x", value: "x" }, { label: "y", value: "y" }, { label: "z", value: "z" }, { label: "a", value: "a" }, { label: "b", value: "b" },
    { label: "x₁", value: "x_{1}" }, { label: "x₂", value: "x_{2}" }, { label: "x⁻¹", value: "x^{-1}" }, { label: "√n", value: "\\sqrt[\\placeholder{}]{\\placeholder{}}" },
    { label: "=", value: "=" }, { label: "≠", value: "\\ne" }, { label: "≤", value: "\\le" }, { label: "≥", value: "\\ge" },
    { label: "≈", value: "\\approx" }, { label: "∝", value: "\\propto" }, { label: "|x|", value: "\\left|\\placeholder{}\\right|" },
    { label: "Sistema", value: "\\begin{cases}\\placeholder{}\\\\\\placeholder{}\\end{cases}" },
    { label: "x₃", value: "x_{3}" }, { label: "aₙ", value: "a_{n}" }, { label: "Δ", value: "\\Delta" }, { label: "∞", value: "\\infty" },
    { label: "Binomio", value: "\\binom{\\placeholder{}}{\\placeholder{}}" }, { label: "Factorizar", value: "\\left(\\placeholder{}\\right)\\left(\\placeholder{}\\right)" },
    { label: "Polinomio", value: "a x^{2}+b x+c" }, { label: "Cuadrática", value: "x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}" },
    { label: "Intervalo", value: "\\left[\\placeholder{},\\placeholder{}\\right]" }, { label: "Sumatoria", value: "\\sum_{i=1}^{n} a_i" },
    { label: "Producto", value: "\\prod_{i=1}^{n} a_i" }, { label: "Raíces", value: "x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}" },
  ],
  functions: [
    { label: "sin", value: "\\sin\\left(\\placeholder{}\\right)" }, { label: "cos", value: "\\cos\\left(\\placeholder{}\\right)" }, { label: "tan", value: "\\tan\\left(\\placeholder{}\\right)" },
    { label: "arcsin", value: "\\arcsin\\left(\\placeholder{}\\right)" }, { label: "arccos", value: "\\arccos\\left(\\placeholder{}\\right)" }, { label: "arctan", value: "\\arctan\\left(\\placeholder{}\\right)" },
    { label: "cot", value: "\\cot\\left(\\placeholder{}\\right)" }, { label: "sec", value: "\\sec\\left(\\placeholder{}\\right)" }, { label: "csc", value: "\\csc\\left(\\placeholder{}\\right)" },
    { label: "sinh", value: "\\sinh\\left(\\placeholder{}\\right)" }, { label: "cosh", value: "\\cosh\\left(\\placeholder{}\\right)" }, { label: "tanh", value: "\\tanh\\left(\\placeholder{}\\right)" },
    { label: "ln", value: "\\ln\\left(\\placeholder{}\\right)" }, { label: "log", value: "\\log\\left(\\placeholder{}\\right)" }, { label: "log base", value: "\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)" },
    { label: "exp", value: "e^{\\placeholder{}}" }, { label: "abs", value: "\\left|\\placeholder{}\\right|" }, { label: "floor", value: "\\left\\lfloor\\placeholder{}\\right\\rfloor" },
    { label: "ceil", value: "\\left\\lceil\\placeholder{}\\right\\rceil" }, { label: "ⁿ√", value: "\\sqrt[\\placeholder{}]{\\placeholder{}}" },
    { label: "arccot", value: "\\operatorname{arccot}\\left(\\placeholder{}\\right)" }, { label: "arcsec", value: "\\operatorname{arcsec}\\left(\\placeholder{}\\right)" },
    { label: "arccsc", value: "\\operatorname{arccsc}\\left(\\placeholder{}\\right)" }, { label: "asinh", value: "\\operatorname{arsinh}\\left(\\placeholder{}\\right)" },
    { label: "acosh", value: "\\operatorname{arcosh}\\left(\\placeholder{}\\right)" }, { label: "atanh", value: "\\operatorname{artanh}\\left(\\placeholder{}\\right)" },
    { label: "sinc", value: "\\operatorname{sinc}\\left(\\placeholder{}\\right)" }, { label: "sgn", value: "\\operatorname{sgn}\\left(\\placeholder{}\\right)" },
    { label: "log₂", value: "\\log_{2}\\left(\\placeholder{}\\right)" }, { label: "log₁₀", value: "\\log_{10}\\left(\\placeholder{}\\right)" },
    { label: "Parte entera", value: "\\left\\lfloor\\placeholder{}\\right\\rfloor" }, { label: "Func. por partes", value: "\\begin{cases}\\placeholder{}&\\text{si }\\placeholder{}\\\\\\placeholder{}&\\text{si }\\placeholder{}\\end{cases}" },
  ],
  calculus: [
    { label: "d/dx", value: "\\frac{d}{dx}\\left(\\placeholder{}\\right)" }, { label: "d²/dx²", value: "\\frac{d^2}{dx^2}\\left(\\placeholder{}\\right)" },
    { label: "∂/∂x", value: "\\frac{\\partial}{\\partial x}\\left(\\placeholder{}\\right)" }, { label: "∫", value: "\\int\\placeholder{}\\,dx" },
    { label: "∫ límites", value: "\\int_{\\placeholder{}}^{\\placeholder{}}\\placeholder{}\\,dx" }, { label: "lim", value: "\\lim_{x\\to\\placeholder{}}\\placeholder{}" },
    { label: "Σ sumatoria", value: "\\sum_{i=1}^{n}\\placeholder{}" }, { label: "dy/dx", value: "\\frac{dy}{dx}" },
    { label: "d/dy", value: "\\frac{d}{dy}\\left(\\placeholder{}\\right)" }, { label: "dⁿ/dxⁿ", value: "\\frac{d^{n}}{dx^{n}}\\left(\\placeholder{}\\right)" },
    { label: "∂²/∂x²", value: "\\frac{\\partial^{2}}{\\partial x^{2}}\\left(\\placeholder{}\\right)" }, { label: "∂/∂y", value: "\\frac{\\partial}{\\partial y}\\left(\\placeholder{}\\right)" },
    { label: "∬", value: "\\iint\\placeholder{}\\,dA" }, { label: "∭", value: "\\iiint\\placeholder{}\\,dV" },
    { label: "∮", value: "\\oint\\placeholder{}\\,dx" }, { label: "lim ∞", value: "\\lim_{x\\to\\infty}\\placeholder{}" },
    { label: "lim x→−∞", value: "\\lim_{x\\to-\\infty}\\placeholder{}" }, { label: "Límite lateral", value: "\\lim_{x\\to\\placeholder{}^{+}}\\placeholder{}" },
    { label: "Gradiente", value: "\\nabla f" }, { label: "Divergencia", value: "\\nabla\\cdot\\vec{F}" },
    { label: "Rotacional", value: "\\nabla\\times\\vec{F}" }, { label: "Laplaciano", value: "\\nabla^{2}f" },
  ],
  statistics: [
    { label: "x̄", value: "\\overline{x}" }, { label: "μ", value: "\\mu" }, { label: "σ", value: "\\sigma" }, { label: "σ²", value: "\\sigma^{2}" },
    { label: "Σ", value: "\\sum_{i=1}^{n} x_i" }, { label: "Promedio", value: "\\overline{x}=\\frac{1}{n}\\sum_{i=1}^{n}x_i" },
    { label: "Varianza", value: "s^2=\\frac{1}{n-1}\\sum_{i=1}^{n}(x_i-\\overline{x})^2" },
    { label: "Desv. est.", value: "s=\\sqrt{\\frac{1}{n-1}\\sum_{i=1}^{n}(x_i-\\overline{x})^2}" },
    { label: "P(A)", value: "P\\left(\\placeholder{}\\right)" }, { label: "P(A∩B)", value: "P\\left(\\placeholder{}\\cap\\placeholder{}\\right)" },
    { label: "n!", value: "n!" }, { label: "nCr", value: "\\binom{n}{r}" },
    { label: "P(A|B)", value: "P\\left(\\placeholder{}\\mid\\placeholder{}\\right)" }, { label: "P(A∪B)", value: "P\\left(\\placeholder{}\\cup\\placeholder{}\\right)" },
    { label: "Bayes", value: "P(A\\mid B)=\\frac{P(B\\mid A)P(A)}{P(B)}" }, { label: "Esperanza", value: "E\\left[X\\right]" },
    { label: "Var(X)", value: "\\operatorname{Var}\\left(X\\right)" }, { label: "Mediana", value: "\\operatorname{Med}\\left(x_1,\\ldots,x_n\\right)" },
    { label: "Permutación", value: "P(n,r)=\\frac{n!}{(n-r)!}" }, { label: "Combinación", value: "C(n,r)=\\binom{n}{r}" },
    { label: "Binomial", value: "P(X=k)=\\binom{n}{k}p^{k}(1-p)^{n-k}" }, { label: "Puntaje z", value: "z=\\frac{x-\\mu}{\\sigma}" },
    { label: "Covarianza", value: "\\operatorname{Cov}(X,Y)" }, { label: "Normal", value: "f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}" },
  ],
  matrices: [
    { label: "2×2", value: "\\begin{bmatrix}\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}\\end{bmatrix}" },
    { label: "3×3", value: "\\begin{bmatrix}\\placeholder{}&\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}&\\placeholder{}\\end{bmatrix}" },
    { label: "Det 2×2", value: "\\begin{vmatrix}\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}\\end{vmatrix}" },
    { label: "Vector", value: "\\begin{bmatrix}\\placeholder{}\\\\\\placeholder{}\\\\\\placeholder{}\\end{bmatrix}" },
    { label: "Transpuesta", value: "A^{T}" }, { label: "Inversa", value: "A^{-1}" }, { label: "Determinante", value: "\\det\\left(A\\right)" },
    { label: "Producto punto", value: "\\vec{u}\\cdot\\vec{v}" }, { label: "Producto cruz", value: "\\vec{u}\\times\\vec{v}" },
    { label: "2×3", value: "\\begin{bmatrix}\\placeholder{}&\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}&\\placeholder{}\\end{bmatrix}" },
    { label: "3×2", value: "\\begin{bmatrix}\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}\\\\\\placeholder{}&\\placeholder{}\\end{bmatrix}" },
    { label: "Identidad 2×2", value: "\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}" }, { label: "Cero 2×2", value: "\\begin{bmatrix}0&0\\\\0&0\\end{bmatrix}" },
    { label: "Traza", value: "\\operatorname{tr}\\left(A\\right)" }, { label: "Rango", value: "\\operatorname{rank}\\left(A\\right)" },
    { label: "Autovalor", value: "\\det\\left(A-\\lambda I\\right)=0" }, { label: "Norma", value: "\\left\\|\\vec{v}\\right\\|" },
    { label: "Vector fila", value: "\\begin{bmatrix}\\placeholder{}&\\placeholder{}&\\placeholder{}\\end{bmatrix}" },
  ],
  symbols: [
    { label: "+", value: "+" }, { label: "−", value: "-" }, { label: "×", value: "\\times" }, { label: "÷", value: "\\div" }, { label: "=", value: "=" }, { label: "≈", value: "\\approx" },
    { label: "≡", value: "\\equiv" }, { label: "∝", value: "\\propto" }, { label: "±", value: "\\pm" }, { label: "≤", value: "\\le" }, { label: "≥", value: "\\ge" }, { label: "≠", value: "\\ne" },
    { label: "<", value: "<" }, { label: ">", value: ">" }, { label: "%", value: "\\%" }, { label: "°", value: "^{\\circ}" }, { label: "!", value: "!" }, { label: "∞", value: "\\infty" },
    { label: "π", value: "\\pi" }, { label: "e", value: "e" }, { label: "i", value: "i" }, { label: "θ", value: "\\theta" }, { label: "Δ", value: "\\Delta" }, { label: "∇", value: "\\nabla" },
    { label: "α", value: "\\alpha" }, { label: "β", value: "\\beta" }, { label: "γ", value: "\\gamma" }, { label: "λ", value: "\\lambda" }, { label: "μ", value: "\\mu" }, { label: "σ", value: "\\sigma" },
    { label: "ω", value: "\\omega" }, { label: "Ω", value: "\\Omega" }, { label: "→", value: "\\to" }, { label: "←", value: "\\leftarrow" }, { label: "↔", value: "\\leftrightarrow" }, { label: "∂", value: "\\partial" },
    { label: "∈", value: "\\in" }, { label: "∉", value: "\\notin" }, { label: "⊂", value: "\\subset" }, { label: "⊆", value: "\\subseteq" }, { label: "∪", value: "\\cup" }, { label: "∩", value: "\\cap" },
    { label: "∅", value: "\\emptyset" }, { label: "∀", value: "\\forall" }, { label: "∃", value: "\\exists" }, { label: "∑", value: "\\sum" }, { label: "∏", value: "\\prod" }, { label: "∴", value: "\\therefore" },
    { label: "( )", value: "\\left(\\placeholder{}\\right)" }, { label: "[ ]", value: "\\left[\\placeholder{}\\right]" }, { label: "{ }", value: "\\left\\{\\placeholder{}\\right\\}" }, { label: "| |", value: "\\left|\\placeholder{}\\right|" }, { label: "⟨ ⟩", value: "\\left\\langle\\placeholder{}\\right\\rangle" }, { label: ",", value: ", " },
    { label: "⇒", value: "\\Rightarrow" }, { label: "⇔", value: "\\Leftrightarrow" }, { label: "¬", value: "\\neg" }, { label: "∧", value: "\\land" }, { label: "∨", value: "\\lor" },
    { label: "∖", value: "\\setminus" }, { label: "∋", value: "\\ni" }, { label: "⊃", value: "\\supset" }, { label: "⊇", value: "\\supseteq" }, { label: "∼", value: "\\sim" },
    { label: "∥", value: "\\parallel" }, { label: "⊥", value: "\\perp" }, { label: "∠", value: "\\angle" }, { label: "△", value: "\\triangle" }, { label: "≅", value: "\\cong" },
    { label: "ℕ", value: "\\mathbb{N}" }, { label: "ℤ", value: "\\mathbb{Z}" }, { label: "ℚ", value: "\\mathbb{Q}" }, { label: "ℝ", value: "\\mathbb{R}" }, { label: "ℂ", value: "\\mathbb{C}" },
    { label: "ε", value: "\\varepsilon" }, { label: "δ", value: "\\delta" }, { label: "φ", value: "\\varphi" }, { label: "ρ", value: "\\rho" }, { label: "τ", value: "\\tau" },
    { label: "ℜ", value: "\\Re" }, { label: "ℑ", value: "\\Im" }, { label: "conjugado", value: "\\overline{\\placeholder{}}" }, { label: "arg", value: "\\arg\\left(\\placeholder{}\\right)" },
    { label: "↦", value: "\\mapsto" }, { label: "∇²", value: "\\nabla^{2}" },
  ],
};

export default function Home() {
  const [solution, setSolution] = useState<ExerciseSolution | null>(null);
  const [recent, setRecent] = useState<RecentSolution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<"solve" | "history">("solve");
  const [exerciseText, setExerciseText] = useState("");
  const [keypadCategory, setKeypadCategory] = useState<KeypadCategory>("basic");
  const [mathEditorReady, setMathEditorReady] = useState(false);
  const exerciseInput = useRef<MathEditorHandle>(null);

  async function solveExercise() {
    if (!exerciseText.trim()) {
      setError("Escribe el ejercicio antes de continuar.");
      return;
    }
    if (exerciseText.length > 4000) {
      setError("El ejercicio no puede superar los 4000 caracteres.");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 85_000);
      let response: Response;
      try {
        response = await fetch("/api/solve", {
          method: "POST",
          body: JSON.stringify({ exercise: exerciseText.trim() }),
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
        });
      } finally {
        clearTimeout(timeoutId);
      }
      const payload = await response.json().catch(() => null) as { error?: string; solution?: ExerciseSolution } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? `El servidor respondió con HTTP ${response.status}. Revisa los registros de Vercel.`);
      }
      if (!payload?.solution) throw new Error("El servidor no devolvió una solución válida. Inténtalo de nuevo.");
      const nextSolution = payload.solution;
      setSolution(nextSolution);
      setRecent((items) => [{
        id: crypto.randomUUID(),
        subject: nextSolution.subject,
        title: nextSolution.recognized_exercise,
        solution: nextSolution,
        createdAt: new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
      }, ...items].slice(0, 6));
    } catch (caught) {
      setError(
        caught instanceof DOMException && caught.name === "AbortError"
          ? "La resolución tardó más de lo esperado y se canceló. Inténtalo de nuevo."
          : caught instanceof Error ? caught.message : "Ocurrió un error inesperado. Inténtalo de nuevo.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function updateExerciseText(value: string) {
    setExerciseText(value);
    setSolution(null);
    setError(value.length > 4000 ? "El ejercicio no puede superar los 4000 caracteres." : "");
  }

  function insertAtCursor(value: string) {
    exerciseInput.current?.insert(value);
  }

  function deleteAtCursor() {
    exerciseInput.current?.deleteBackward();
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="#inicio">
          <Image className="brand-logo" src="/ESPE.png" alt="Logo de la ESPE" width={700} height={350} priority />
          <span className="brand-name">DoMath<span>.</span></span>
        </a>
        {recent.length > 0 && (
          <button className="history-toggle" onClick={() => setActiveView(activeView === "solve" ? "history" : "solve")}>
            {activeView === "solve" ? "Historial" : "Volver al ejercicio"}
          </button>
        )}
      </header>

      <main className="main-area" id="inicio">
        {activeView === "history" ? (
          <section className="content-wrap history-view">
            <div className="page-heading">
              <h1>Historial</h1>
              <p>Ejercicios resueltos durante esta visita.</p>
            </div>
            <div className="history-list">
              {recent.map((item) => (
                <button
                  className="history-row"
                  key={item.id}
                  onClick={() => {
                    setSolution(item.solution);
                    setError("");
                    setActiveView("solve");
                  }}
                >
                  <BookOpen size={18} />
                  <span className="history-copy">
                    <strong>{item.title || "Ejercicio sin título"}</strong>
                    <span>{item.subject}</span>
                  </span>
                  <span className="history-time"><Clock3 size={14} />{item.createdAt}</span>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="content-wrap">
            <div className="page-heading">
              <span className="page-kicker"><Calculator size={14} /> CALCULADORA MATEMÁTICA</span>
            </div>
            <section className="solver-column" aria-label="Resolver ejercicio">
              <div id="exercise-input-panel">
                <div className="manual-entry">
                  <label className="manual-input-label" htmlFor="exercise-text">Operación o problema matemático</label>
                  <MathEditor
                    ref={exerciseInput}
                    initialValue={exerciseText}
                    onChange={updateExerciseText}
                    onReady={setMathEditorReady}
                  />
                  <div className="manual-input-meta">
                    <span>{exerciseText.length}/4000</span>
                  </div>
                  <div className="keypad-panel" aria-label="Teclado matemático">
                    <div className="keypad-categories" role="tablist" aria-label="Categorías del teclado">
                      {KEYPAD_CATEGORIES.map((category) => (
                        <button
                          className={`keypad-category ${keypadCategory === category.id ? "is-active" : ""}`}
                          id={`keypad-tab-${category.id}`}
                          key={category.id}
                          type="button"
                          role="tab"
                          aria-selected={keypadCategory === category.id}
                          aria-controls="keypad-panel"
                          onClick={() => setKeypadCategory(category.id)}
                        >
                          {category.label}
                        </button>
                      ))}
                    </div>
                    <div className="keypad-toolbar">
                      <span>{KEYPAD_CATEGORIES.find((category) => category.id === keypadCategory)?.description}</span>
                      <div>
                        <button className="keypad-tool-button cursor-tool-button cursor-left-button" type="button" onClick={() => exerciseInput.current?.moveLeft()} aria-label="Mover cursor a la izquierda" title="Mover cursor a la izquierda" disabled={!mathEditorReady}><ArrowLeft size={24} strokeWidth={2.8} /></button>
                        <button className="keypad-tool-button cursor-tool-button cursor-right-button" type="button" onClick={() => exerciseInput.current?.moveRight()} aria-label="Mover cursor a la derecha" title="Mover cursor a la derecha" disabled={!mathEditorReady}><ArrowRight size={24} strokeWidth={2.8} /></button>
                        <button className="keypad-tool-button delete-tool-button" type="button" onClick={deleteAtCursor} aria-label="Borrar carácter" disabled={!mathEditorReady}><Delete size={18} /><span>Borrar</span></button>
                        <button className="keypad-tool-button clear-tool-button" type="button" onClick={() => exerciseInput.current?.clear()} disabled={!mathEditorReady}><Delete size={18} /><span>Limpiar</span></button>
                      </div>
                    </div>
                    <div className={`keypad ${keypadCategory === "basic" ? "keypad-basic" : ""}`} id="keypad-panel" role="tabpanel" aria-labelledby={`keypad-tab-${keypadCategory}`}>
                      {KEYPAD_KEYS[keypadCategory].map((key) => (
                        <button
                          className="keypad-key"
                          key={`${key.label}-${key.value}`}
                          type="button"
                          title={`Insertar ${key.value}`}
                          onClick={() => insertAtCursor(key.value)}
                          disabled={!mathEditorReady}
                        >
                          {key.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {error && <div className="error-message" role="alert"><CircleHelp size={17} /><span>{error}</span></div>}
              {exerciseText.trim() && !solution && (
                <button className="solve-button" onClick={solveExercise} disabled={isLoading || exerciseText.length > 4000}>
                  {isLoading && <LoaderCircle className="spin" size={17} />}
                  {isLoading ? "Resolviendo tu ejercicio…" : "Resolver paso a paso"}
                  {!isLoading && <ChevronRight size={17} />}
                </button>
              )}
              {solution && (
                <div className="solution-panel">
                  <div className="solution-header">
                    <div>
                      <p className="eyebrow">EJERCICIO IDENTIFICADO</p>
                      <h2><MathContent text={solution.subject.replace(/^#{1,6}\s*/, "")} /><span className="subject-separator">/</span><MathContent text={solution.topic.replace(/^#{1,6}\s*/, "")} /></h2>
                    </div>
                    <span className={`confidence-badge confidence-${solution.confidence}`}>
                      {solution.confidence === "high" ? "Alta confianza" : solution.confidence === "medium" ? "Confianza media" : "Revisa el enunciado"}
                    </span>
                  </div>
                  <div className="recognized-box"><span className="mini-label">ENUNCIADO</span><div className="recognized-content"><MathContent text={solution.recognized_exercise} /></div></div>
                  {solution.graph.should_graph && <GraphPlot graph={solution.graph} />}
                  {solution.given_data.length > 0 && (
                    <div className="given-data">
                      <span className="mini-label">DATOS</span>
                      <div>{solution.given_data.map((datum, index) => <span className="data-chip" key={`${datum}-${index}`}><MathContent text={datum} /></span>)}</div>
                    </div>
                  )}
                  <div className="steps-heading"><span className="mini-label">PROCEDIMIENTO</span><span>{solution.steps.length} pasos</span></div>
                  <ol className="steps-list">
                    {solution.steps.map((step, index) => (
                      <li className="step-row" key={`${step.title}-${index}`}>
                        <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                        <div className="step-content">
                          <h3><MathContent text={step.title} /></h3>
                          <div className="step-explanation"><MathContent text={step.explanation} /></div>
                          {step.formula && <div className="formula-line"><MathContent text={step.formula} display /></div>}
                          {step.result && <div className="step-result"><MathContent text={step.result} /></div>}
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="answer-box">
                    <div className="answer-title"><span className="answer-check"><Check size={16} /></span><span>RESPUESTA</span></div>
                    <div className="answer-content"><MathContent text={solution.final_answer} /></div>
                  </div>
                  {solution.needs_clarification && (
                    <div className="clarification-box">
                      <CircleHelp size={18} />
                      <div><strong>Necesitamos aclarar algo</strong><div className="clarification-content"><MathContent text={solution.clarification_message || "El enunciado puede ser ambiguo. Añade los datos que faltan e inténtalo de nuevo."} /></div></div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </section>
        )}
      </main>
      <footer className="page-footer">
        <div className="footer-content">
          <a className="footer-brand" href="#inicio">DoMath<span>.</span></a>
          <p className="footer-copyright">© 2026 DoMath · Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}