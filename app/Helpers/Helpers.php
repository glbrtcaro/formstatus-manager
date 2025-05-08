<?php
// app/Helpers/Helpers.php

use Carbon\Carbon;

if ( !function_exists( 'simplifyDate' ) ) {
    /**
     * Return “X days ago” for the past 1–29 days, otherwise fall back to Carbon::diffForHumans().
     *
     * @param \Carbon\Carbon|string $date
     *
     * @return string
     */
    function simplifyDate( $date ): string
    {
        // ensure we have a Carbon instance
        $date = $date instanceof Carbon ? $date : Carbon::parse( $date );

        $daysDiff = Carbon::now()->diffInDays( $date );

        if ( $daysDiff === 1 ) {
            return '1 day ago';
        }

        if ( $daysDiff > 1 && $daysDiff < 30 ) {
            return "{$daysDiff} days ago";
        }

        return $date->diffForHumans();
    }
}
