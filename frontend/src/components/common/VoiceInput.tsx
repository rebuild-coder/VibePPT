import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Volume2, VolumeX, Loader2 } from 'lucide-react';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  onError?: (error: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function VoiceInput({
  onTranscript,
  onError,
  placeholder = '点击开始录音...',
  disabled = false
}: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // 检查语音识别支持
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'zh-CN';

      recognitionRef.current.onresult = (event: any) => {
        const results = event.results;
        const lastResult = results[results.length - 1];
        if (lastResult.isFinal) {
          const text = lastResult[0].transcript;
          setTranscript(text);
          onTranscript(text);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          onError?.('无法访问麦克风，请检查权限');
        } else {
          onError?.(`语音识别错误: ${event.error}`);
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        setIsProcessing(false);
      };
    } else {
      setIsSupported(false);
      onError?.('您的浏览器不支持语音识别');
    }

    return () => {
      recognitionRef.current?.stop();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [onTranscript, onError]);

  // 音频可视化
  const updateAudioLevel = (stream: MediaStream) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    
    const audioContext = audioContextRef.current;
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    
    source.connect(analyser);
    analyserRef.current = analyser;
    
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    
    const update = () => {
      if (!isRecording) return;
      
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setAudioLevel(average / 128);
      animationRef.current = requestAnimationFrame(update);
    };
    
    update();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // 启动语音识别
      recognitionRef.current?.start();
      setIsRecording(true);
      
      // 启动音频可视化
      updateAudioLevel(stream);
    } catch (error) {
      console.error('无法访问麦克风:', error);
      onError?.('无法访问麦克风，请检查权限');
    }
  };

  const stopRecording = () => {
    // 停止语音识别
    recognitionRef.current?.stop();
    
    // 停止音频可视化
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    // 关闭音频流
    mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
    
    setIsRecording(false);
    setAudioLevel(0);
  };

  const handleToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      setTranscript('');
      startRecording();
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center space-x-2">
        <button
          onClick={handleToggle}
          disabled={disabled}
          className={`p-3 rounded-full transition-all ${
            isRecording
              ? 'bg-red-100 text-red-600 animate-pulse'
              : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isRecording ? (
            <Square className="w-5 h-5" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>
        
        {/* 音频波形指示器 */}
        {isRecording && (
          <div className="flex-1 h-10 flex items-center space-x-1">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="w-1 bg-primary-500 rounded-full transition-all"
                style={{
                  height: `${Math.max(20, Math.min(100, audioLevel * 100 + (i * 5)))}%`,
                  opacity: audioLevel > 0.3 ? 1 : 0.3
                }}
              />
            ))}
          </div>
        )}
        
        {isRecording && (
          <span className="text-sm text-red-600 animate-pulse">
            录音中...
          </span>
        )}
        
        {isProcessing && (
          <span className="text-sm text-gray-500 flex items-center">
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            处理中...
          </span>
        )}
      </div>
      
      {/* 实时转写 */}
      {transcript && (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">{transcript}</p>
        </div>
      )}
      
      {!isRecording && !transcript && (
        <p className="mt-1 text-xs text-gray-400">{placeholder}</p>
      )}
    </div>
  );
}
