package com.agrirent.order.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.order.dto.OrderDtos.CreateBookingRequest;
import com.agrirent.order.dto.OrderDtos.UpdateStatusRequest;
import com.agrirent.order.entity.Booking;
import com.agrirent.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/order")
@RequiredArgsConstructor
@Tag(name = "Order & Booking API", description = "Equipment rental slot booking, 1-on-1 allocation, FSM state lifecycle")
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/book")
    @Operation(summary = "Book equipment rental slot (Race-condition safe)")
    public ResponseEntity<ApiResponse<Booking>> createBooking(@Valid @RequestBody CreateBookingRequest request) {
        Booking booking = orderService.createBooking(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(booking, "Booking created successfully"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking details by ID")
    public ResponseEntity<ApiResponse<Booking>> getBookingById(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getBookingById(id)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update booking status (FSM transition + publish order.completed on COMPLETED)")
    public ResponseEntity<ApiResponse<Booking>> updateBookingStatus(
            @PathVariable("id") String id,
            @Valid @RequestBody UpdateStatusRequest request) {
        Booking updated = orderService.updateBookingStatus(id, request);
        return ResponseEntity.ok(ApiResponse.ok(updated, "Booking status updated to " + request.getStatus()));
    }

    @GetMapping("/farmer/{farmerId}")
    @Operation(summary = "List all bookings by farmer ID")
    public ResponseEntity<ApiResponse<List<Booking>>> getBookingsByFarmer(@PathVariable("farmerId") String farmerId) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getBookingsByFarmer(farmerId)));
    }

    @GetMapping("/vendor/{vendorId}")
    @Operation(summary = "List all bookings by vendor ID")
    public ResponseEntity<ApiResponse<List<Booking>>> getBookingsByVendor(@PathVariable("vendorId") String vendorId) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getBookingsByVendor(vendorId)));
    }
}
