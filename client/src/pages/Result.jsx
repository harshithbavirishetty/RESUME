import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';

const Result = () => {
    const location = useLocation();
    const { result } = location.state || {};

    if (!result) {
        return (
            <div className="flex flex-col items-center justify-center test-center py-20">
                <p className="text-gray-500">No results found.</p>
                <Link to="/" className="mt-4 text-blue-600 hover:underline">Return Home</Link>
            </div>
        );
    }

    const { score, total, status, results } = result;
    const percentage = Math.round((score / total) * 100);
    const isPass = status === 'Pass';

    return (
        <div className="max-w-4xl mx-auto py-10">
            {/* Score Header */}
            <div className={`text-center p-10 rounded-2xl mb-8 ${isPass ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className="inline-block p-4 rounded-full bg-white shadow-sm mb-4">
                    {isPass ? (
                        <CheckCircle className="w-16 h-16 text-green-500" />
                    ) : (
                        <XCircle className="w-16 h-16 text-red-500" />
                    )}
                </div>
                <h1 className={`text-4xl font-bold mb-2 ${isPass ? 'text-green-800' : 'text-red-800'}`}>
                    {isPass ? 'Congratulations! Passed' : 'Assessment Failed'}
                </h1>
                <p className="text-gray-600 text-lg">
                    You scored <span className="font-bold">{score}</span> out of <span className="font-bold">{total}</span> ({percentage}%)
                </p>
            </div>

            {/* Actions */}
            <div className="flex justify-center mb-10">
                <Link
                    to="/"
                    className="px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
                >
                    Back to Home
                </Link>
            </div>

            {/* Key Stats / Improvements could go here */}

            {/* Detailed Review */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Detailed Review</h3>
                {results.map((q, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex gap-3">
                            <span className="font-mono text-gray-400 text-sm mt-1">{idx + 1}.</span>
                            <div className="flex-grow">
                                <p className="font-medium text-gray-900 mb-3">{q.questionText}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                    {q.options.map((opt, optIdx) => {
                                        let style = "bg-gray-50 border-gray-200 text-gray-600";
                                        // Logic for highlighting
                                        if (opt === q.correctAnswer) style = "bg-green-100 border-green-300 text-green-800 font-medium";
                                        if (opt === q.userAnswer && opt !== q.correctAnswer) style = "bg-red-100 border-red-300 text-red-800";

                                        return (
                                            <div key={optIdx} className={`p-3 rounded border ${style}`}>
                                                {opt}
                                                {opt === q.correctAnswer && <span className="float-right text-xs uppercase font-bold tracking-wider">Correct</span>}
                                                {opt === q.userAnswer && opt !== q.correctAnswer && <span className="float-right text-xs uppercase font-bold tracking-wider">Your Answer</span>}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Result;
