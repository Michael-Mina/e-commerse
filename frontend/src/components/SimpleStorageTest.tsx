import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import { FaUpload, FaCheck, FaExclamationTriangle, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SimpleStorageTest: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const testStorage = async () => {
    setTesting(true);
    setResult(null);

    try {
      console.log('🔍 Iniciando prueba de Firebase Storage...');
      
      // Verificar que storage esté disponible
      if (!storage) {
        throw new Error('Firebase Storage no está configurado');
      }

      console.log('✅ Storage disponible:', storage);

      // Crear un archivo de prueba simple
      const testContent = 'Hello Firebase Storage!';
      const testBlob = new Blob([testContent], { type: 'text/plain' });
      
      // Crear referencia
      const testRef = ref(storage, `test/simple_test_${Date.now()}.txt`);
      console.log('📍 Referencia creada:', testRef.fullPath);

      // Subir archivo
      console.log('⬆️ Subiendo archivo...');
      const snapshot = await uploadBytes(testRef, testBlob);
      console.log('✅ Archivo subido:', snapshot);

      // Obtener URL
      console.log('🔗 Obteniendo URL...');
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('✅ URL obtenida:', downloadURL);

      setResult('success');
      toast.success('Firebase Storage funciona correctamente');
      
    } catch (error: any) {
      console.error('❌ Error en la prueba:', error);
      
      let errorMessage = 'Error desconocido';
      if (error.code === 'storage/unauthorized') {
        errorMessage = 'No tienes permisos. Verifica las reglas de Firebase Storage.';
      } else if (error.code === 'storage/object-not-found') {
        errorMessage = 'Objeto no encontrado.';
      } else if (error.code === 'storage/quota-exceeded') {
        errorMessage = 'Cuota excedida.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setResult('error');
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
      <h3 className="text-xl font-bold text-white mb-4">Prueba Simple de Storage</h3>
      
      <div className="space-y-4">
        <div className="bg-white/5 rounded-lg p-4">
          <p className="text-white/70 text-sm mb-4">
            Esta prueba verifica que Firebase Storage esté funcionando correctamente.
          </p>
          
          <button
            onClick={testStorage}
            disabled={testing}
            className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
          >
            {testing ? (
              <FaSpinner className="h-5 w-5 animate-spin" />
            ) : (
              <FaUpload className="h-5 w-5" />
            )}
            <span>{testing ? 'Probando...' : 'Probar Storage'}</span>
          </button>
        </div>

        {result && (
          <div className={`rounded-lg p-4 ${
            result === 'success' 
              ? 'bg-green-500/20 border border-green-500/30' 
              : 'bg-red-500/20 border border-red-500/30'
          }`}>
            <div className="flex items-center space-x-3">
              {result === 'success' ? (
                <FaCheck className="h-5 w-5 text-green-400" />
              ) : (
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              )}
              <div>
                <h4 className={`font-semibold ${
                  result === 'success' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {result === 'success' ? 'Prueba Exitosa' : 'Error en la Prueba'}
                </h4>
                <p className="text-white/70 text-sm">
                  {result === 'success' 
                    ? 'Firebase Storage está funcionando correctamente.'
                    : 'Revisa la consola del navegador para más detalles.'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4">
          <h4 className="text-yellow-400 font-semibold mb-2">Si la prueba falla:</h4>
          <div className="text-yellow-200 text-sm space-y-1">
            <p>1. Ve a Firebase Console → Storage</p>
            <p>2. Habilita Firebase Storage</p>
            <p>3. Configura reglas de seguridad (modo de prueba)</p>
            <p>4. Verifica la consola del navegador (F12)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleStorageTest;
