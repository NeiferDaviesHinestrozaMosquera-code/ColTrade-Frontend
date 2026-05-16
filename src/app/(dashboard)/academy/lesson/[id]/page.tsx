'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { getAcademyLesson, submitQuiz, AcademyLesson } from '@/services/academy.service';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [lesson, setLesson] = useState<AcademyLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const data = await getAcademyLesson(id);
        setLesson(data);
        if (data.progress?.completed) {
          setSubmitted(true);
          setScore(data.progress.score);
        }
      } catch (error) {
        console.error('Error fetching lesson:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLesson();
  }, [id]);

  const handleOptionSelect = (questionId: string, option: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmitQuiz = async () => {
    if (!lesson?.quizQuestions) return;
    
    // Check if all questions are answered
    const allAnswered = lesson.quizQuestions.every((q) => answers[q.id]);
    if (!allAnswered) {
      alert('Por favor, responde todas las preguntas antes de finalizar.');
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption,
      }));

      const res = await submitQuiz(lesson.id, formattedAnswers);
      setSubmitted(true);
      setScore(res.score);
      // Actualizar el estado local
      setLesson((prev) => 
        prev ? { ...prev, progress: { completed: true, score: res.score } } : null
      );
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Hubo un error al enviar el quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="text-center py-20 text-[var(--text-muted)]">
        Lección no encontrada
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
      <button
        onClick={() => router.push('/academy')}
        className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-brand-500 transition-colors"
      >
        <ArrowLeft size={16} /> Volver a la academia
      </button>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <div className="p-8 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
          <div className="text-sm font-medium text-brand-600 dark:text-brand-400 mb-2">
            Módulo: {lesson.module?.title}
          </div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">{lesson.title}</h1>
        </div>

        <div className="p-8 prose dark:prose-invert max-w-none text-[var(--text-secondary)]">
          <ReactMarkdown>{lesson.content}</ReactMarkdown>
        </div>
      </div>

      {/* QUIZ SECTION */}
      {lesson.quizQuestions && lesson.quizQuestions.length > 0 && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            ✏️ Evaluación de Conocimientos
          </h2>

          <div className="space-y-8">
            {lesson.quizQuestions.map((q, index) => (
              <div key={q.id} className="space-y-4">
                <p className="font-medium text-[var(--text-primary)]">
                  {index + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((option, optIndex) => {
                    const isSelected = answers[q.id] === option;
                    return (
                      <button
                        key={optIndex}
                        onClick={() => handleOptionSelect(q.id, option)}
                        disabled={submitted}
                        className={`w-full text-left p-4 rounded-lg border transition-all ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                            : 'border-[var(--border-subtle)] hover:border-brand-300 text-[var(--text-secondary)]'
                        } ${submitted ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[var(--bg-subtle)]'}`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{option}</span>
                          {isSelected && <CheckCircle size={18} className="text-brand-500" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            {submitted ? (
              <div className="flex items-center gap-3 text-green-600 dark:text-green-400 font-medium">
                <CheckCircle size={24} />
                <span>
                  ¡Lección completada! {score !== null && `Tu puntaje: ${score}%`}
                </span>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Debes responder todas las preguntas para finalizar la lección.
              </p>
            )}

            <div className="flex gap-4 w-full md:w-auto">
              {!submitted ? (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={submitting}
                  className="w-full md:w-auto bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-70"
                >
                  {submitting ? 'Enviando...' : 'Finalizar Lección'}
                </button>
              ) : (
                <button
                  onClick={() => router.push('/academy')}
                  className="w-full md:w-auto bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-6 py-2.5 rounded-lg font-medium transition-colors"
                >
                  Volver al índice
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
