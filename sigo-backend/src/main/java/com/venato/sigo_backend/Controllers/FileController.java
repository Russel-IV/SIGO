package com.venato.sigo_backend.Controllers;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.venato.sigo_backend.Entities.FileEntity;
import com.venato.sigo_backend.Services.FileService;

import java.io.IOException;
import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/files")
public class FileController {

    private final FileService fileService;

    @Autowired
    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    @PostMapping
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                    @RequestParam("rut") String rut,
                                    @RequestParam("solicitudId") String solicitudId) throws IOException {
        return new ResponseEntity<>(fileService.uploadFile(file, rut, solicitudId), HttpStatus.OK);
    }

    @GetMapping("/{rut}/{solicitudId}")
    public ResponseEntity<ByteArrayResource> download(@PathVariable String rut, @PathVariable String solicitudId) throws IOException {
        FileEntity loadFile = fileService.downloadFileByRutAndSolicitudId(rut, solicitudId);

        if (loadFile.getFile() == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(loadFile.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + loadFile.getFilename() + "\"")
                .body(new ByteArrayResource(loadFile.getFile()));
    }

    @GetMapping("/{rut}")
    public ResponseEntity<List<FileEntity>> getFilesByRut(@PathVariable String rut) {
        List<FileEntity> files = fileService.getFilesByRut(rut);
        return new ResponseEntity<>(files, HttpStatus.OK);
    }

    @DeleteMapping("/{solicitudId}")
    public ResponseEntity<?> deleteFile(@PathVariable String solicitudId) {
        boolean deleted = fileService.deleteFileById(solicitudId);
        if (deleted) {
            return ResponseEntity.ok().body("File deleted successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error deleting file.");
        }
    }
}

