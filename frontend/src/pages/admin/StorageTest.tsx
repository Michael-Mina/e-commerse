import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL, listAll } from 'firebase/storage';
import { storage } from '../../config/firebase';
import { FaUpload, FaCheck, FaExclamationTriangle, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';
import SimpleStorageTest from '../../components/SimpleStorageTest';

const StorageTest: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testFile, setTestFile] = useState<File | null>(null);

  const testStorageConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      console.log('🔍 Verificando conexión a Firebase Storage...');
      
      // Verificar que storage esté disponible
      if (!storage) {
        throw new Error('Firebase Storage no está inicializado');
      }

      console.log('✅ Firebase Storage inicializado correctamente');

      // Crear un archivo de prueba
      const testContent = 'Test file for Firebase Storage';
      const testBlob = new Blob([testContent], { type: 'text/plain' });
      const testFileName = `test_${Date.now()}.txt`;
      
      console.log('📁 Creando archivo de prueba...');
      
      // Crear referencia
      const testRef = ref(storage, `test/${testFileName}`);
      console.log('📍 Referencia creada:', testRef.fullPath);

      // Subir archivo de prueba
      console.log('⬆️ Subiendo archivo de prueba...');
      const snapshot = await uploadBytes(testRef, testBlob);
      console.log('✅ Archivo subido:', snapshot);

      // Obtener URL
      console.log('🔗 Obteniendo URL de descarga...');
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('✅ URL obtenida:', downloadURL);

      // Listar archivos en la carpeta test
      console.log('📋 Listando archivos...');
      const listRef = ref(storage, 'test');
      const listResult = await listAll(listRef);
      console.log('✅ Archivos listados:', listResult.items.length);

      setTestResult('success');
      toast.success('Firebase Storage funciona correctamente');
      
    } catch (error: any) {
      console.error('❌ Error en la prueba:', error);
      
      let errorMessage = 'Error desconocido';
      if (error.code === 'storage/unauthorized') {
        errorMessage = 'No tienes permisos para acceder a Firebase Storage. Verifica las reglas de seguridad.';
      } else if (error.code === 'storage/object-not-found') {
        errorMessage = 'El objeto no se encontró en Storage.';
      } else if (error.code === 'storage/quota-exceeded') {
        errorMessage = 'Se ha excedido la cuota de almacenamiento.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setTestResult('error');
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setTesting(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setTestFile(file);
    }
  };

  const testRealFile = async () => {
    if (!testFile) return;

    setTesting(true);
    setTestResult(null);

    try {
      console.log('🔍 Probando subida de archivo real...', testFile.name);
      
      const fileName = `real_test_${Date.now()}_${testFile.name}`;
      const testRef = ref(storage, `test/${fileName}`);
      
      console.log('⬆️ Subiendo archivo real...');
      const snapshot = await uploadBytes(testRef, testFile);
      console.log('✅ Archivo real subido:', snapshot);
      
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('✅ URL del archivo real:', downloadURL);
      
      setTestResult('success');
      toast.success('Archivo real subido exitosamente');
      
    } catch (error: any) {
      console.error('❌ Error subiendo archivo real:', error);
      setTestResult('error');
      toast.error(`Error: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Prueba de Firebase Storage</h1>
              <p className="text-white/70">
                Verifica que Firebase Storage esté configurado correctamente
              </p>
            </div>

            {/* Información de configuración */}
            <div className="bg-white/5 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Configuración Actual</h3>
              <div className="space-y-2 text-sm text-white/80">
                <p><strong>Storage:</strong> {storage ? '✅ Inicializado' : '❌ No inicializado'}</p>
                <p><strong>Proyecto:</strong> e-commerce-ee444</p>
                <p><strong>Dominio:</strong> e-commerce-ee444.firebasestorage.app</p>
              </div>
            </div>

            {/* Prueba simple */}
            <div className="mb-8">
              <SimpleStorageTest />
            </div>

            {/* Prueba de conexión */}
            <div className="space-y-6">
              <div className="bg-white/5 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Prueba Avanzada</h3>
                <p className="text-white/70 mb-4">
                  Esta prueba creará un archivo de texto en Firebase Storage para verificar la conectividad.
                </p>
                <button
                  onClick={testStorageConnection}
                  disabled={testing}
                  className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
                >
                  {testing ? (
                    <FaSpinner className="h-5 w-5 animate-spin" />
                  ) : (
                    <FaUpload className="h-5 w-5" />
                  )}
                  <span>{testing ? 'Probando...' : 'Probar Conexión Avanzada'}</span>
                </button>
              </div>

              {/* Prueba con archivo real */}
              <div className="bg-white/5 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Prueba con Archivo Real</h3>
                <p className="text-white/70 mb-4">
                  Selecciona una imagen para probar la subida de archivos reales.
                </p>
                <div className="space-y-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="block w-full text-sm text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-cosmic file:text-white hover:file:bg-cosmic-purple"
                  />
                  {testFile && (
                    <div className="flex items-center space-x-4">
                      <span className="text-white/70">Archivo seleccionado: {testFile.name}</span>
                      <button
                        onClick={testRealFile}
                        disabled={testing}
                        className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {testing ? (
                          <FaSpinner className="h-4 w-4 animate-spin" />
                        ) : (
                          <FaUpload className="h-4 w-4" />
                        )}
                        <span>Subir Archivo</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Resultado de la prueba */}
              {testResult && (
                <div className={`rounded-lg p-6 ${
                  testResult === 'success' 
                    ? 'bg-green-500/20 border border-green-500/30' 
                    : 'bg-red-500/20 border border-red-500/30'
                }`}>
                  <div className="flex items-center space-x-3">
                    {testResult === 'success' ? (
                      <FaCheck className="h-6 w-6 text-green-400" />
                    ) : (
                      <FaExclamationTriangle className="h-6 w-6 text-red-400" />
                    )}
                    <div>
                      <h4 className={`font-semibold ${
                        testResult === 'success' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {testResult === 'success' ? 'Prueba Exitosa' : 'Error en la Prueba'}
                      </h4>
                      <p className="text-white/70 text-sm">
                        {testResult === 'success' 
                          ? 'Firebase Storage está funcionando correctamente.'
                          : 'Revisa la consola del navegador para más detalles del error.'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Instrucciones de configuración */}
            <div className="mt-8 bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-yellow-400 mb-4">Si la prueba falla:</h3>
              <div className="space-y-2 text-sm text-yellow-200">
                <p>1. Ve a Firebase Console → Storage</p>
                <p>2. Habilita Firebase Storage si no está activado</p>
                <p>3. Configura las reglas de seguridad (modo de prueba)</p>
                <p>4. Verifica que el proyecto esté correctamente configurado</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StorageTest;
