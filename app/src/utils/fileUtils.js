import * as FileSystem from 'expo-file-system';
import * as Asset from 'expo-asset';

export const copyCSVToDocuments = async () => {
  try {
    // Check if the file already exists in the document directory
    const filePath = FileSystem.documentDirectory + 'updated_recommendations_merged.csv';
    const fileInfo = await FileSystem.getInfoAsync(filePath);
    
    if (!fileInfo.exists) {
      // Load the CSV file from assets
      const asset = Asset.Asset.fromModule(require('../../../data/updated_recommendations_merged.csv'));
      await asset.downloadAsync();
      
      // Copy the file to the document directory
      await FileSystem.copyAsync({
        from: asset.localUri,
        to: filePath,
      });
    }
    
    return filePath;
  } catch (error) {
    console.error('Error copying CSV file:', error);
    throw error;
  }
}; 